"""The job worker: runs queued and running jobs chunk by chunk under a lease (INTEGRATION_API P6).

A chunk's data writes, its outcomes and the job's checkpoint (``processed``) commit in one
transaction, so a job resumed after a crash starts at the first item without an outcome and never
repeats or skips one. An ``independent`` job's chunk is ``JOB_CHUNK_ITEMS`` items; an ``atomic``
job is one chunk.

**Lease.** A worker claims a job by setting ``leaseOwner`` and ``leaseExpiresAt`` in a short
transaction. While it runs a chunk, a heartbeat thread renews the lease every third of
``JOB_LEASE_SECONDS`` in a short session of its own, whatever the step, a single long statement
included (0.11 N2, D170): a job stays with its worker however long a step takes, and is taken over
only once its process stops renewing (stopped, frozen, cut off from the database). A chunk does not
keep the job row locked while it applies items, so a cancel request never waits for it (D28, D175);
before it commits, it locks the row and checks it still holds the lease, and rolls back when another
worker took the job over. A process that stops mid-chunk loses that chunk's work only; the job
resumes once its lease expires. A job of one step (a profile, an inference, a dry run, a check, a
move's settling step) also looks for a cancel request there, so a job asked to stop, by a cancel or
by a newer job of its subject (D171), never writes over a newer one.
One worker runs one chunk at a time, whichever thread asks (its loop, or ``run_until_idle``): its
claims accept its own leases, so two of its threads would otherwise run the same chunk (0.11 S1).
Lock order inside a chunk: the workspace (live) or the change set, then the write path's own
(records), then the job row at the checkpoint (ARCHITECTURE).

**Stopping.** Before each chunk the worker reads the job: a cancel request finishes it
``cancelled``; a release no longer the pinned one fails it with ``MODEL_RELEASE_CHANGED``; another
refusal of the context (a retired workspace, a lost change set claim) fails it with that error. An
``atomic`` job's chunk also checks for a cancel request between items and rolls back completely.
Any other error rolls the chunk back and fails the job with ``JOB_FAILED`` (D29). Items without an
outcome then become ``unprocessed`` with the stop's reason; chunks committed before stay applied.

**Retention.** The worker expires finished jobs past ``expiresAt`` every hour (D14, D30), deletes
inbox notices older than 90 days (0.12 NT1), and removes the job files no completed job serves any
more (``files.py``).

**Imports** (Base 0.9 J2, D73) run on the batch worker. An import's first step binds its file
(``imports/binding.py``): its rejected rows become its first outcomes and its items its inputs, in
one commit; a restart before that commit binds the file again. Its chunks then run as a background
batch's. Its file goes once the job finishes. A preview (0.9 J3) runs its items in one step that is
rolled back (``preview.py``), records what they would do and waits for confirmation without
a lease; a confirmed preview is queued again and binds its file anew (D81).

**Source files** (0.10 A3): a ``profile`` job stages a source file's cells and profiles them in one
step (``sources/profiling.py``). A ``dryRun`` binds a draft's source file from its staged cells and
previews every item against the draft's model, as an import's preview does, then completes with its
summary (``sources/dry_run.py``); it stops as ``cancelled`` once its draft has changed. An
``inference`` (0.10 A6) proposes from a draft's source file in one step (``sources/inference/``).
A file of an import profile is checked once profiled (0.10 A5c): a ``profileCheck`` compares its
columns, then binds its staged cells through the profile and previews every item in the profile's
workspace as a dry run does, and completes with its report (``sources/profile_check.py``).

**Exports** (Base 0.9 J1, D53) run on a worker of their own, which claims only ``export`` jobs while
the batch worker claims the rest, so neither kind waits behind the other. An export runs in one
step from one snapshot (``exports.py``); a cancel request, the lease and progress go through a short
session of the worker's own, between the export's rows. A failed, cancelled or lost export leaves no
file; a completed one's file is renamed into place before the commit that completes the job.
"""

import hashlib
import logging
import os
import socket
import threading
import time
from collections.abc import Callable
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any, Self
from uuid import uuid4

from pydantic import TypeAdapter
from sqlalchemy import JSON, case, cast, func, literal, or_, select, text, update
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Session

from ...common.outage import OutageLog, database_unavailable
from ...common.time import as_utc
from ...config import get_settings
from ...errors import ApiError, api_error
from ...models.commands import BatchItem
from ...models.database import AiTask, ChangeSet, Job, SourceFile
from ..agent_access import applications
from ..agent_access import calls as agent_calls
from ..authorization.requesters import job_writer
from ..authorization.writes import set_writer
from ..identity import sessions
from ..imports.binding import ImportLimits, bind_import
from ..model import change_set_migrations, migrations
from ..moves import move_job, move_load
from ..moves.mapping_inference import run_inference as run_mapping_inference
from ..notifications import inbox
from ..proposals import calls as ai_calls
from ..proposals import mapping_job
from ..proposals.calls import record_apart
from ..proposals.registry import AiConfiguration
from ..sources.dry_run import (
    book_opener,
    dry_run_context,
    is_items_run,
    record_dry_run,
    superseded,
)
from ..sources.inference.run import run_inference
from ..sources.items_summary import name_twice
from ..sources.profile_check import (
    complete_unbound,
    prepare,
    queue_check,
    record_check,
    record_findings,
)
from ..sources.profiling import profile_source_file
from ..sources.store import expire_superseded, load_source_file
from ..tasks import agent as session_files
from ..tasks import design_job
from ..tasks import job as ai_task
from ..tasks import store as task_store
from .background import CANCELLABLE, open_job_context
from .batches import BatchContext, run_items
from .exports import ExportControl, ExportOutcome, run_export
from .files import JobFiles
from .kinds import (
    BATCH_KINDS,
    JOB_KINDS,
    KINDS,
    ROW_KINDS,
    STAGED_KINDS,
)
from .preview import preview_items, record_preview
from .store import (
    FINISHED,
    JobCancelled,
    LeaseLost,
    complete_job,
    expire_jobs,
    finish_export,
    load_inputs,
    previewing,
    record_binding,
    record_outcomes,
    stop_export,
    stop_job,
)

logger = logging.getLogger(__name__)

# A job queued or cancelled in this process wakes the worker at once. Otherwise it looks again when
# a lease held elsewhere expires, and at least this often (a job queued by another process).
IDLE_SECONDS = 60.0
RETRY_SECONDS = 2.0
SWEEP_SECONDS = 3600.0
# A sweep that failed (a database outage at start, say) runs again after this.
SWEEP_RETRY_SECONDS = 30.0
# An export whose finished file could not be put in place runs again this many times in all, then fails.
EXPORT_FINISH_ATTEMPTS = 3
# The worker threads' names, which a measurement of one request's statements leaves out.
THREAD_NAME = "rdm-job-worker"
EXPORT_THREAD_NAME = "rdm-export-worker"
ASSISTANT_THREAD_NAME = "rdm-assistant-worker"
_ITEM = TypeAdapter(BatchItem)


@dataclass(frozen=True)
class WorkerSettings:
    chunk_items: int
    lease_seconds: int
    retention_days: int
    # An import's items once its file is bound, under the batch limits (D13).
    atomic_max_items: int = 10_000
    background_max_items: int = 1_000_000
    # The items a preview runs (JOB_PREVIEW_MAX_ITEMS; 0.9 J3, D83; batches since 0.9 K2).
    preview_max_items: int = 10_000
    # The proposal provider and its policy (AI_*; 0.16 AP1).
    ai: AiConfiguration | None = None


class _Heartbeat:
    """Renews the lease of the job a worker runs from a thread of its own, every third of the
    lease, until the chunk ends (D170). Finding the job held by another worker, it marks the lease
    lost and stops: the chunk then ends at its next check or its commit. A renewal that fails (the
    database unreachable) is tried again at the next beat; the lease expires if none succeeds."""

    def __init__(self, worker: JobWorker, sequence_id: int) -> None:
        self.worker, self.sequence_id = worker, sequence_id
        self.lost = threading.Event()
        self._done = threading.Event()
        self._thread = threading.Thread(
            target=self._beat, name=f"{worker.thread_name}-heartbeat", daemon=True
        )

    def __enter__(self) -> Self:
        self._thread.start()
        return self

    def __exit__(self, *exc: object) -> None:
        self._done.set()
        self._thread.join()

    def _beat(self) -> None:
        interval = self.worker.settings.lease_seconds / 3
        while not self._done.wait(interval):
            try:
                renewed = self.worker._extend(self.sequence_id)
            except Exception:
                logger.warning(
                    "The job worker could not renew its lease on job %s; it tries again",
                    self.sequence_id,
                    exc_info=True,
                )
                continue
            if not renewed:
                self.lost.set()
                return


class JobWorker:
    """Runs jobs in this process: ``run_once`` runs one chunk; ``start`` runs them on a thread."""

    def __init__(
        self,
        session_factory: Callable[[], Session],
        settings: WorkerSettings,
        *,
        owner: str | None = None,
        kinds: tuple[str, ...] = BATCH_KINDS,
        files: JobFiles | None = None,
        sweeps: bool = True,
        thread_name: str = THREAD_NAME,
    ) -> None:
        self.session_factory = session_factory
        self.settings = settings
        self.owner = owner or f"{socket.gethostname()}:{os.getpid()}:{uuid4().hex[:8]}"
        self.kinds = kinds
        self.files = files
        self.sweeps = sweeps
        self.thread_name = thread_name
        self._wake = threading.Event()
        self._stopping = threading.Event()
        self._thread: threading.Thread | None = None
        self._one_chunk = threading.Lock()
        # The earliest expiry of a lease another worker holds, seen by the last claim.
        self._leased_elsewhere_until: datetime | None = None
        # How often finishing each export (by job) failed, for the attempts it is given.
        self._finish_failures: dict[int, int] = {}
        # The running chunk's heartbeat (one chunk at a time, ``_one_chunk``).
        self._heartbeat: _Heartbeat | None = None
        # This worker's partial export files carry it, so a worker that lost an export to another
        # never writes or removes the other's file (D174).
        self.lease_token = hashlib.sha256(self.owner.encode()).hexdigest()[:12]

    # --- one step ---------------------------------------------------------------------------------

    def run_once(self) -> bool:
        """Claim the oldest job this worker may run and run its next chunk; ``False`` when none
        is waiting."""
        with self._one_chunk:
            sequence_id = self._claim()
            if sequence_id is None:
                return False
            with _Heartbeat(self, sequence_id) as heartbeat:
                self._heartbeat = heartbeat
                try:
                    self._run_chunk(sequence_id)
                finally:
                    self._heartbeat = None
            return True

    def run_until_idle(self) -> int:
        """Run chunks until no job is waiting; the number of chunks run."""
        chunks = 0
        while self.run_once():
            chunks += 1
        return chunks

    def sweep(self, now: datetime | None = None) -> int:
        """Expire finished jobs past their retention, delete source files superseded longer ago
        (0.10 A3, D5), delete inbox notices past theirs (0.12 NT1, D465) and remove the files no
        job or source file serves any more, and delete the refresh tokens no renewal can use (0.17
        AS-D4); the number of jobs expired."""
        now = now or datetime.now(UTC)
        with self.session_factory() as session:
            expired = expire_jobs(session, now)
            superseded_files = expire_superseded(session, now, self.settings.retention_days)
            # A task and its file go once its retention is over (0.16 AP6a, AP-D24).
            superseded_files += task_store.expire(session, now)
            inbox.expire(session, now)
            agent_calls.expire(session, now, get_settings().mcp_calls_days)
            ai_calls.expire_content(session, now)
            applications.expire(session, now)
            sessions.prune_refresh_tokens(session, now)
            session.commit()
            if self.files is not None:
                for source_file_id in superseded_files:
                    self.files.upload(source_file_id).unlink(missing_ok=True)
            if self.files is not None:
                self.files.reconcile(session)
                session_files.sweep(session, self.files)
        return expired

    def _claim(self) -> int | None:
        now = datetime.now(UTC)
        claimable = (
            Job.kind.in_(self.kinds),
            Job.state.in_(CANCELLABLE),
            or_(
                Job.lease_owner.is_(None),
                Job.lease_owner == self.owner,
                Job.lease_expires_at <= now,
            ),
        )
        with self.session_factory() as session:
            sequence_id = session.scalar(
                select(Job.sequence_id).where(*claimable).order_by(Job.sequence_id).limit(1)
            )
            if sequence_id is None:
                self._leased_elsewhere_until = session.scalar(
                    select(func.min(Job.lease_expires_at)).where(
                        Job.kind.in_(self.kinds),
                        Job.state.in_(CANCELLABLE),
                        Job.lease_owner.is_not(None),
                        Job.lease_owner != self.owner,
                    )
                )
                return None
            claimed = session.execute(
                update(Job)
                .where(Job.sequence_id == sequence_id, *claimable)
                .values(
                    state="running",
                    stage=_claim_stage(),
                    started_at=func.coalesce(Job.started_at, now),
                    lease_owner=self.owner,
                    lease_expires_at=now + timedelta(seconds=self.settings.lease_seconds),
                )
                .execution_options(synchronize_session=False)
            )
            if claimed.rowcount != 1:
                # Another worker claimed it first.
                session.rollback()
                return None
            session.commit()
        return sequence_id

    def _run_chunk(self, sequence_id: int) -> None:
        with self.session_factory() as session:
            job = session.get(Job, sequence_id)
            if job is None or job.state != "running" or job.lease_owner != self.owner:
                return
            job_id = job.id
            if job.cancel_requested_at is not None:
                session.rollback()
                self._stop(sequence_id, "cancelled", "JOB_CANCELLED", None)
                return
            kind = KINDS[job.kind]
            if kind.worker == "export":
                session.expunge(job)
                session.rollback()
                self._run_export(job)
                return
            try:
                # Each step as its requester, with their permissions now (0.12 Z2, D294).
                set_writer(session, job_writer(session, job))
                if kind.step is not None:
                    getattr(self, kind.step)(session, job)
                elif kind.rows and job.total is None:
                    self._bind(session, job)
                elif previewing(job):
                    self._preview(session, job)
                else:
                    self._apply_chunk(session, job)
            except JobCancelled:
                session.rollback()
                self._stop(sequence_id, "cancelled", "JOB_CANCELLED", None)
            except LeaseLost:
                session.rollback()
            except ApiError as error:
                session.rollback()
                reason = (
                    "MODEL_RELEASE_CHANGED"
                    if error.code == "MODEL_RELEASE_CHANGED"
                    else "JOB_FAILED"
                )
                self._stop(sequence_id, "failed", reason, _error_body(error))
            except Exception as exc:
                session.rollback()
                if database_unavailable(exc) is not None:
                    # Not the job's failure: the loop reports it in one line and retries, and the
                    # lease decides who goes on with the job (0.11 N3, D183).
                    raise
                correlation_id = uuid4().hex
                logger.exception(
                    "Job %s failed in a chunk (correlation ID %s); its applied chunks stay",
                    job_id,
                    correlation_id,
                )
                self._stop(
                    sequence_id,
                    "failed",
                    "JOB_FAILED",
                    {
                        "code": "JOB_FAILED",
                        "message": "The job stopped because of an internal error. Items it "
                        "applied before stay applied; the rest are unprocessed and may be sent "
                        "again. If it recurs, report the correlation ID",
                        "details": {"correlationId": correlation_id},
                    },
                )

    def _apply_chunk(self, session: Session, job: Job) -> None:
        atomic = job.parameters.get("policy") == "atomic"
        context = open_job_context(session, job)
        inputs = load_inputs(session, job, job.total if atomic else self.settings.chunk_items)
        outcomes = run_items(
            session,
            context,
            [(index, _ITEM.validate_python(item)) for index, item in inputs],
            policy=job.parameters["policy"],
            on_existing=job.parameters.get("onExisting", "reject"),
            other_workspace_ids=job.parameters.get("otherWorkspaceIds", "refuse"),
            expected_change_set_version=job.change_set_version,
            job_id=job.id,
            should_stop=self._chunk_check(job.sequence_id) if atomic else None,
            file_rows=job.kind in ROW_KINDS,
        )
        self._hold_lease(session, job.sequence_id)
        record_outcomes(session, job, outcomes)
        if context.change_set is not None:
            job.change_set_version = session.scalar(
                select(ChangeSet.version).where(ChangeSet.id == context.change_set.id)
            )
        if job.processed >= job.total:
            complete_job(session, job, retention_days=self.settings.retention_days)
        else:
            job.lease_expires_at = datetime.now(UTC) + timedelta(
                seconds=self.settings.lease_seconds
            )
        session.commit()
        self._finished_import(job)

    # --- migrations (0.11 V1) ---------------------------------------------------------------------

    def _migrate(self, session: Session, job: Job) -> None:
        """A migration's preview, rolled back and left waiting, or its confirmed execution, in one
        step each (``model/migrations.py``)."""
        retention = self.settings.retention_days
        # A step left by an earlier run (a lost lease, a preview) is not this run's.
        self._clear_step(job.sequence_id)
        session.refresh(job, ["report"])

        # A preview changes nothing, so a stop request ends it at its next step; a confirmed
        # execution commits whole or not at all, and is not stopped.
        stoppable = previewing(job)

        def hold() -> None:
            self._hold_lease(session, job.sequence_id, cancellable=stoppable)

        def renew(step: dict[str, Any] | None = None) -> None:
            # Between a long step's statements: ends the step when another worker holds the job.
            # A step that starts is written with the lease, in a session of its own, so a reader
            # sees it while the step's transaction is open (UI2-D4).
            if step is not None and not self._extend(job.sequence_id, step):
                raise LeaseLost
            if self._renewed(job.sequence_id) and stoppable:
                raise JobCancelled

        # A change set's move (0.11 V3) is the same job kind over the change set's rows.
        steps = change_set_migrations if migrations.moves_change_set(job) else migrations
        if previewing(job):
            steps.run_preview(session, job, retention_days=retention, hold=hold, renew=renew)
            session.commit()
            return
        steps.execute(session, job, retention_days=retention, hold=hold, renew=renew)

    def _extend(self, sequence_id: int, step: dict[str, Any] | None = None) -> bool:
        """The heartbeat's renewal, in a short session of its own; ``False`` when another worker
        holds the job. It waits only while the chunk holds the job row to commit. With ``step`` (a
        migration's ``{key, number, of}``) the report names the step that runs; the step's own
        transaction replaces the report when it ends, which clears it."""
        with self.session_factory() as session:
            values: dict[str, Any] = {
                "lease_expires_at": datetime.now(UTC)
                + timedelta(seconds=self.settings.lease_seconds)
            }
            if step is not None:
                values["report"] = cast(
                    func.coalesce(cast(Job.report, JSONB), literal({}, JSONB)).op("||")(
                        literal({"step": step}, JSONB)
                    ),
                    JSON,
                )
            renewed = session.execute(
                update(Job)
                .where(Job.sequence_id == sequence_id, Job.lease_owner == self.owner)
                .values(**values)
                .execution_options(synchronize_session=False)
            )
            if step is not None and renewed.rowcount == 1:
                # The jobs trigger sends nothing for a report change: tell the event stream, so
                # a reader sees the step move. Delivered at the commit, as the trigger's are.
                session.execute(
                    text("SELECT pg_notify('rdm_job_events', id) FROM jobs WHERE sequence_id = :s"),
                    {"s": sequence_id},
                )
            session.commit()
        return renewed.rowcount == 1

    def _clear_step(self, sequence_id: int) -> None:
        """Drop a stale step from the job's report, in a session of its own."""
        with self.session_factory() as session:
            session.execute(
                text(
                    "UPDATE jobs SET report = (report::jsonb - 'step')::json "
                    "WHERE sequence_id = :s AND report IS NOT NULL AND report::jsonb ? 'step'"
                ),
                {"s": sequence_id},
            )
            session.commit()

    def _lease_lost(self) -> bool:
        return self._heartbeat is not None and self._heartbeat.lost.is_set()

    # --- imports ----------------------------------------------------------------------------------

    def _bind(self, session: Session, job: Job) -> None:
        """Bind the import's file into its outcomes and inputs in one commit (0.9 J2). Under
        ``atomic`` a rejected row ends the job there: its items become ``unprocessed``."""
        context = self._context(session, job)
        if job.kind == "profileCheck":
            runnable = prepare(session, job, context.model)
            self._hold_lease(session, job.sequence_id)
            if not runnable:
                # The profile has problems, or no source fits the file: the report is complete.
                complete_unbound(session, job, retention_days=self.settings.retention_days)
                session.commit()
                return
            # The check's report and its profile commit before binding: binding renews the lease
            # from a session of its own, which would wait for this one's lock on the job row.
            session.commit()
            job = session.get(Job, job.sequence_id)
        files = self._files()
        bound = bind_import(
            session,
            job,
            files.source(job.id),
            context.model,
            lambda: self._binding_check(job),
            ImportLimits(
                atomic_max_items=self.settings.atomic_max_items,
                background_max_items=self.settings.background_max_items,
            ),
            book_opener(session, job, files) if job.kind in STAGED_KINDS else None,
        )
        self._hold_lease(session, job.sequence_id)
        record_binding(
            session, job, rejected=bound.rejected, items=bound.items, report=bound.report
        )
        if job.kind == "profileCheck":
            record_findings(job, bound.findings)
        retention = self.settings.retention_days
        if previewing(job):
            # The preview runs next, every item whatever the policy (D80).
            job.stage = "previewing"
            job.lease_expires_at = datetime.now(UTC) + timedelta(
                seconds=self.settings.lease_seconds
            )
        elif job.parameters.get("policy") == "atomic" and bound.rejected:
            stop_job(
                session,
                job,
                state="completed",
                reason="BATCH_ROLLED_BACK",
                error=None,
                retention_days=retention,
            )
        elif job.processed >= job.total:
            complete_job(session, job, retention_days=retention)
        else:
            job.lease_expires_at = datetime.now(UTC) + timedelta(
                seconds=self.settings.lease_seconds
            )
        session.commit()
        self._finished_import(job)

    def _preview(self, session: Session, job: Job) -> None:
        """Run the preview's items and roll them back (D82); then, holding the lease, record what
        they would do and leave the job waiting for confirmation. A restart meanwhile runs the
        preview again from the stored inputs."""
        sequence_id = job.sequence_id
        context = self._context(session, job)
        dry_run = job.kind == "dryRun"
        outcomes = preview_items(
            session,
            job,
            context,
            # A dry run and a profile's check run the whole file (D67).
            limit=job.total if job.kind in STAGED_KINDS else self.settings.preview_max_items,
            should_stop=self._stop_check(job),
        )
        # What only the loaded state shows is read before the rollback (0.13 AB).
        findings = (
            name_twice(session, job, [o.index for o in outcomes if o.status == "applied"])
            if dry_run and is_items_run(job.parameters)
            else None
        )
        session.rollback()
        self._hold_lease(session, sequence_id, cancellable=job.kind in STAGED_KINDS)
        job = session.get(Job, sequence_id)
        if dry_run:
            record_dry_run(
                session,
                job,
                outcomes,
                context.model,
                retention_days=self.settings.retention_days,
                findings=findings,
            )
            if "taskId" in job.parameters:
                ai_task.checked(
                    session,
                    job,
                    ai=self.settings.ai,
                    retention_days=self.settings.retention_days,
                )
        elif job.kind == "profileCheck":
            record_check(
                session, job, outcomes, context.model, retention_days=self.settings.retention_days
            )
        else:
            record_preview(session, job, outcomes, retention_days=self.settings.retention_days)
        session.commit()

    def _context(self, session: Session, job: Job) -> BatchContext:
        """Where the job's items run: a dry run's, with its draft's model; any other's."""
        if job.kind == "dryRun":
            return dry_run_context(session, job)
        return open_job_context(session, job)

    def _stop_check(self, job: Job) -> Callable[[], bool]:
        """A preview's stop check; a dry run also stops once its draft has changed."""
        renewed = self._chunk_check(job.sequence_id)
        if job.kind != "dryRun" or "taskId" in job.parameters:
            # A task's dry run is stopped by a cancel request: a newer plan asks for it.
            return renewed
        parameters = dict(job.parameters)

        def check() -> bool:
            if renewed():
                return True
            with self.session_factory() as session:
                return superseded(session, parameters)

        return check

    # --- source files -----------------------------------------------------------------------------

    def _profile(self, session: Session, job: Job) -> None:
        """Stage and profile the job's source file in one step and complete the job."""
        source_file_id = job.parameters["sourceFileId"]
        profile_source_file(
            session,
            source_file_id,
            self._files().upload(source_file_id),
            lambda: self._binding_check(job),
        )
        self._hold_lease(session, job.sequence_id, cancellable=True)
        complete_job(session, job, retention_days=self.settings.retention_days)
        # A profile has no items, so no result.
        job.result = None
        source = load_source_file(session, source_file_id)
        if source.profile_key is not None and _newest_of_profile(session, source):
            # A profile's next file is checked once profiled (0.10 A5c, D83); a file a newer one
            # replaced meanwhile is not, so the profile's check stays its newest file's (D172).
            queue_check(session, source, retention_days=self.settings.retention_days)
        session.commit()

    def _infer(self, session: Session, job: Job) -> None:
        """Propose from the job's draft's source file in one step and complete the job (0.10 A6)."""
        run_inference(session, job, check=lambda: self._binding_check(job))
        self._hold_lease(session, job.sequence_id, cancellable=True)
        complete_job(session, job, retention_days=self.settings.retention_days)
        # An inference has no items, so no result.
        job.result = None
        session.commit()

    def _infer_mapping(self, session: Session, job: Job) -> None:
        """Propose a model mapping in one step and complete the job (0.11 X1)."""
        run_mapping_inference(session, job, check=lambda: self._binding_check(job))
        self._hold_lease(session, job.sequence_id, cancellable=True)
        complete_job(session, job, retention_days=self.settings.retention_days)
        # An inference has no items, so no result.
        job.result = None
        session.commit()

    def _task(self, session: Session, job: Job) -> None:
        """One phase of an assistant task: its reading, its plan or its fixes (0.16 AP6a,
        ``tasks/job.py``)."""
        sequence_id = job.sequence_id
        stop = self._stop_check(job)

        def check() -> None:
            # Reads nothing of the job's row: it runs while the provider is about to be asked.
            if stop():
                raise JobCancelled

        ai_task.run(
            session,
            job,
            ai_task.Context(
                ai=self.settings.ai,
                files=self._files(),
                check=check,
                record=record_apart(self.session_factory),
                hold=lambda cancellable=False: self._hold_lease(
                    session, sequence_id, cancellable=cancellable
                ),
                retention_days=self.settings.retention_days,
            ),
        )

    def _propose_targets(self, session: Session, job: Job) -> None:
        """Targets for the unmapped sources of a mapping view (0.16 AP2): the first step binds the
        sources and their candidates; each later one asks the provider about a batch and writes
        what it chose into the change set (``proposals/mapping_job.py``)."""
        retention = self.settings.retention_days
        if job.total is None:
            mapping_job.bind(
                session, job, self.settings.ai.context_tokens if self.settings.ai else None
            )
            self._hold_lease(session, job.sequence_id, cancellable=True)
            if job.total == 0:
                complete_job(session, job, retention_days=retention)
            else:
                job.lease_expires_at = datetime.now(UTC) + timedelta(
                    seconds=self.settings.lease_seconds
                )
            session.commit()
            return
        if self.settings.ai is None:
            raise api_error(409, "AI_NOT_CONFIGURED", "This worker has no AI configuration")
        mapping_job.step(
            session,
            job,
            self.settings.ai,
            record=record_apart(self.session_factory),
            hold=lambda cancellable=False: self._hold_lease(
                session, job.sequence_id, cancellable=cancellable
            ),
            retention_days=retention,
            lease_seconds=self.settings.lease_seconds,
        )

    # --- moves (0.11 X2, X3) ----------------------------------------------------------------------

    def _move(self, session: Session, job: Job) -> None:
        """A move: its binding committed with its rows and inputs; then, at the next chunk, the
        preview of every input, rolled back, the job left waiting with its summary
        (``moves/move_job.py``); once confirmed, or at once with ``stage: execute``, its load into
        a change set, one step per chunk (``moves/move_load.py``)."""
        sequence_id = job.sequence_id
        if job.total is not None and move_load.loading(job):
            move_load.load_step(
                session,
                job,
                chunk_items=self.settings.chunk_items,
                hold=lambda last=False: self._hold_lease(session, sequence_id, cancellable=last),
                retention_days=self.settings.retention_days,
            )
            if job.state == "running":
                job.lease_expires_at = datetime.now(UTC) + timedelta(
                    seconds=self.settings.lease_seconds
                )
            session.commit()
            return
        if job.total is None:
            move_job.bind(session, job)
            self._hold_lease(session, sequence_id)
            job.lease_expires_at = datetime.now(UTC) + timedelta(
                seconds=self.settings.lease_seconds
            )
            session.commit()
            return

        def hold(clean: Session) -> None:
            self._hold_lease(clean, sequence_id, cancellable=True)

        move_job.preview(
            session,
            job,
            should_stop=self._chunk_check(sequence_id),
            hold=hold,
            retention_days=self.settings.retention_days,
        )
        session.commit()

    def _binding_check(self, job: Job) -> None:
        """While a file is bound or staged: renew the lease, and stop for a cancel request, a lost
        lease or, for a dry run, its draft changed."""
        if self._stop_check(job)():
            raise JobCancelled

    def _chunk_check(self, sequence_id: int) -> Callable[[], bool]:
        """An atomic chunk's or a preview's stop check (D28), asked every few hundred items; a
        lost lease stops it."""
        return lambda: self._renewed(sequence_id)

    def _lease(self, session: Session, sequence_id: int, *, lock: bool = False) -> bool:
        """The one lease check: ``True`` when a cancel was requested; raises ``LeaseLost`` when
        another worker holds the job. A plain read never waits for the job row (the heartbeat
        keeps the lease, D170); with ``lock`` the row is locked until the session's transaction
        ends, for the commit that ends a step."""
        if self._lease_lost():
            raise LeaseLost
        statement = select(Job.lease_owner, Job.cancel_requested_at).where(
            Job.sequence_id == sequence_id
        )
        row = session.execute(statement.with_for_update() if lock else statement).one()
        if row.lease_owner != self.owner:
            raise LeaseLost
        return row.cancel_requested_at is not None

    def _renewed(self, sequence_id: int) -> bool:
        """``True`` when a cancel was requested; raises ``LeaseLost`` when another worker holds
        the job, from a short session of its own."""
        with self.session_factory() as session:
            return self._lease(session, sequence_id)

    def _finished_import(self, job: Job) -> None:
        if job.kind == "import" and job.state in FINISHED and self.files is not None:
            self.files.remove(job.id)

    def _hold_lease(self, session: Session, sequence_id: int, *, cancellable: bool = False) -> None:
        """Lock the job row for the commit that ends a step, holding the lease; with
        ``cancellable``, a job of one step asked to stop meanwhile stops here, writing nothing
        (D171)."""
        cancelled = self._lease(session, sequence_id, lock=True)
        if cancellable and cancelled:
            raise JobCancelled

    # --- exports ----------------------------------------------------------------------------------

    def _run_export(self, job: Job) -> None:
        """Run the export from one snapshot in a session of its own; this worker's short sessions
        answer its checks (cancel, lease, progress) meanwhile."""
        files = self._files()
        # This worker's own partial file: a worker that lost the export removes only its own
        # (D174); the rest of the job's files go only through ``_stop``, which holds the lease.
        partial = files.partial(job.id, self.lease_token)
        control = ExportControl(
            check=lambda total, processed: self._export_check(job.sequence_id, total, processed)
        )
        try:
            files.directory.mkdir(parents=True, exist_ok=True)
            # The requester's right, read before the export's snapshot begins (D294).
            with self.session_factory() as check:
                writer = job_writer(check, job)
            with self.session_factory() as work:
                try:
                    set_writer(work, writer)
                    outcome = run_export(work, job, partial, control)
                finally:
                    work.rollback()
        except JobCancelled:
            partial.unlink(missing_ok=True)
            self._stop(job.sequence_id, "cancelled", "JOB_CANCELLED", None)
            return
        except LeaseLost:
            # Another worker holds the export: no stop row, and this worker's partial file goes.
            partial.unlink(missing_ok=True)
            return
        except ApiError as error:
            partial.unlink(missing_ok=True)
            reason = (
                "MODEL_RELEASE_CHANGED" if error.code == "MODEL_RELEASE_CHANGED" else "JOB_FAILED"
            )
            self._stop(job.sequence_id, "failed", reason, _error_body(error))
            return
        except Exception as exc:
            partial.unlink(missing_ok=True)
            if database_unavailable(exc) is not None:
                raise  # As a chunk's (0.11 N3, D183).
            correlation_id = uuid4().hex
            logger.exception(
                "Export %s failed (correlation ID %s); it left no file", job.id, correlation_id
            )
            self._stop(
                job.sequence_id,
                "failed",
                "JOB_FAILED",
                {
                    "code": "JOB_FAILED",
                    "message": "The export stopped because of an internal error and left no file. "
                    "Request it again; if it recurs, report the correlation ID",
                    "details": {"correlationId": correlation_id},
                },
            )
            return
        try:
            self._finish_file(job, partial, outcome)
        except Exception as exc:
            if database_unavailable(exc) is not None:
                raise  # As a chunk's: the loop retries, the lease decides who goes on.
            attempts = self._finish_failures[job.sequence_id] = (
                self._finish_failures.get(job.sequence_id, 0) + 1
            )
            correlation_id = uuid4().hex
            logger.exception(
                "Export %s could not be completed (attempt %s of %s, correlation ID %s)",
                job.id,
                attempts,
                EXPORT_FINISH_ATTEMPTS,
                correlation_id,
            )
            if attempts < EXPORT_FINISH_ATTEMPTS:
                return  # The lease is still this worker's: the next round runs the export again.
            self._finish_failures.pop(job.sequence_id, None)
            partial.unlink(missing_ok=True)
            self._stop(
                job.sequence_id,
                "failed",
                "JOB_FAILED",
                {
                    "code": "JOB_FAILED",
                    "message": "The export stopped because of an internal error and left no file. "
                    "Request it again; if it recurs, report the correlation ID",
                    "details": {"correlationId": correlation_id},
                },
            )
        else:
            self._finish_failures.pop(job.sequence_id, None)

    def _finish_file(self, job: Job, partial: Path, outcome: ExportOutcome) -> None:
        """Put the written file in place and complete the job, under the job's row."""
        files = self._files()
        with self.session_factory() as session:
            try:
                self._hold_lease(session, job.sequence_id)
            except LeaseLost:
                session.rollback()
                partial.unlink(missing_ok=True)
                return
            # Renamed into place under the job's row: no other worker can complete the export
            # meanwhile, so this never replaces another's file.
            partial.replace(files.final(job.id, outcome.extension))
            stored = session.get(Job, job.sequence_id)
            finish_export(
                session, stored, outcome.output, retention_days=self.settings.retention_days
            )
            session.commit()

    def _export_check(self, sequence_id: int, total: int | None, processed: int) -> bool:
        """Record progress under the job's row; ``True`` when a cancel was requested. The lease
        lost to another worker raises ``LeaseLost`` (``_lease``)."""
        with self.session_factory() as session:
            cancelled = self._lease(session, sequence_id, lock=True)
            session.execute(
                update(Job)
                .where(Job.sequence_id == sequence_id)
                .values(
                    total=total,
                    processed=processed,
                    stage="writing",
                )
                .execution_options(synchronize_session=False)
            )
            session.commit()
            return cancelled

    def _files(self) -> JobFiles:
        if self.files is None:
            raise RuntimeError("This worker was started without JOB_FILE_DIR; it runs no exports")
        return self.files

    def _stop(
        self, sequence_id: int, state: str, reason: str, error: dict[str, Any] | None
    ) -> None:
        # A new session: the chunk's may be bound to a release no longer active.
        with self.session_factory() as session:
            try:
                self._hold_lease(session, sequence_id)
            except LeaseLost:
                return
            job = session.get(Job, sequence_id)
            if job.kind == "migration" and job.report and "step" in job.report:
                job.report = {key: value for key, value in job.report.items() if key != "step"}
            if job.kind == "export":
                stop_export(
                    session,
                    job,
                    state=state,
                    error=error,
                    retention_days=self.settings.retention_days,
                )
                session.commit()
                if self.files is not None:
                    self.files.remove(job.id)
                return
            stop_job(
                session,
                job,
                state=state,
                reason=reason,
                error=error,
                retention_days=self.settings.retention_days,
            )
            if (
                job.kind == "dryRun"
                and state == "failed"
                and {"taskId", "draftId"} <= set(job.parameters)
            ):
                # A design's dry run that could not run goes back to the assistant (0.16 AP6).
                design_job.dry_run_failed(
                    session,
                    job,
                    error,
                    ai=self.settings.ai,
                    retention_days=self.settings.retention_days,
                )
            if job.kind == "aiTask" and state == "failed":
                # The task the job served is told now, not at its next read: nothing then shows a
                # task as working that no job works on.
                task = session.scalar(
                    select(AiTask)
                    .where(AiTask.public_id == job.parameters.get("taskId"))
                    .with_for_update()
                )
                if task is not None and task.job_id == job.id:
                    task_store.sync(session, task, get_settings().ai_task_retention_days)
            session.commit()
            self._finished_import(job)

    # --- the thread -------------------------------------------------------------------------------

    def start(self) -> None:
        self._stopping.clear()
        self._thread = threading.Thread(target=self._loop, name=self.thread_name, daemon=True)
        self._thread.start()

    def stop(self, timeout: float = 30.0) -> None:
        """Stop after the running chunk and release this worker's leases, so another process
        resumes its jobs at once."""
        self._stopping.set()
        self._wake.set()
        if self._thread is not None:
            self._thread.join(timeout)
            self._thread = None
        try:
            with self.session_factory() as session:
                session.execute(
                    update(Job)
                    .where(Job.lease_owner == self.owner, Job.state == "running")
                    .values(lease_owner=None, lease_expires_at=None)
                    .execution_options(synchronize_session=False)
                )
                session.commit()
        except Exception:
            logger.exception("The job worker could not release its leases; they expire instead")

    def wake(self) -> None:
        """A job was queued or cancelled: look now rather than at the next poll."""
        self._wake.set()

    def _loop(self) -> None:
        # Only the batch worker sweeps; the export worker's next sweep never comes.
        next_sweep = 0.0 if self.sweeps else float("inf")
        outage = OutageLog(logger, "The job worker", RETRY_SECONDS)
        # Kept across passes: a pass that does not sweep, or a job that ran, does not end an outage
        # of the sweep (R172-F27).
        sweep_failing = False
        while not self._stopping.is_set():
            worked, wait = False, IDLE_SECONDS
            if self.sweeps and time.monotonic() >= next_sweep:
                # The sweep has a try of its own: one that keeps failing must not stop the jobs.
                try:
                    self.sweep()
                    sweep_failing = False
                    next_sweep = time.monotonic() + SWEEP_SECONDS
                except Exception as exc:  # noqa: BLE001 - logged by OutageLog
                    sweep_failing = True
                    next_sweep = time.monotonic() + SWEEP_RETRY_SECONDS
                    outage.failed(exc)
            try:
                worked = self.run_once()
                if not worked and self._leased_elsewhere_until is not None:
                    expires_in = as_utc(self._leased_elsewhere_until) - datetime.now(UTC)
                    wait = min(IDLE_SECONDS, max(0.1, expires_in.total_seconds()))
                if not sweep_failing:
                    outage.succeeded()
            except Exception as exc:  # noqa: BLE001 - every failure is logged by OutageLog
                outage.failed(exc)
                wait = RETRY_SECONDS
            if not worked:
                # next_sweep is always ahead: an hour after a sweep that worked, a short retry after
                # one that failed.
                wait = min(wait, next_sweep - time.monotonic())
                self._wake.wait(max(0.0, wait))
                self._wake.clear()


def _claim_stage() -> Any:
    """The stage a claimed job shows, from its kind's entry (``kinds.py``): its fixed one, "binding"
    while a kind that binds has no total yet, "previewing" while a preview runs, else "applying"."""
    whens: list[tuple[Any, str]] = []
    for stage in dict.fromkeys(k.stage for k in JOB_KINDS if k.stage is not None):
        # A kind that binds first shows "binding" before its own stage.
        named = [k for k in JOB_KINDS if k.stage == stage]
        if any(k.binds for k in named):
            binding = [k.name for k in named if k.binds]
            whens.append((Job.kind.in_(binding) & Job.total.is_(None), "binding"))
        whens.append((Job.kind.in_([k.name for k in named]), stage))
    binding = [k.name for k in JOB_KINDS if k.binds and k.stage is None]
    whens.append((Job.kind.in_(binding) & Job.total.is_(None), "binding"))
    previewing_kinds = [k.name for k in JOB_KINDS if k.previewed or k.previews_apart]
    whens.append(
        (
            Job.kind.in_(previewing_kinds)
            & Job.confirmed_at.is_(None)
            & (Job.parameters["stage"].as_string() == "preview"),
            "previewing",
        )
    )
    return case(*whens, else_="applying")


def _newest_of_profile(session: Session, source: SourceFile) -> bool:
    """Whether no newer file of the source's profile was uploaded (D172)."""
    return not session.scalar(
        select(func.count()).where(
            SourceFile.profile_key == source.profile_key, SourceFile.id > source.id
        )
    )


def _error_body(error: ApiError) -> dict[str, Any]:
    body: dict[str, Any] = {"code": error.code, "message": error.message}
    if error.details is not None:
        body["details"] = error.details
    return body
