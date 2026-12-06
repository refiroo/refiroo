"""Background batches: queued with their items (D27), cancelled on request (D28), and the context
each chunk writes in (INTEGRATION_API P6).

A background batch answers once it is queued: the job, its items as inputs and its idempotency key
commit together, and the worker (``worker.py``) runs it chunk by chunk. A request refused before
that (a context, a stale change set claim, a release activated meanwhile) leaves no job.
"""

from collections.abc import Callable
from datetime import UTC, datetime

from sqlalchemy import ColumnElement, func, update
from sqlalchemy.orm import Session

from ...db import lock_job_subject
from ...errors import ApiError, api_error
from ...models.commands import BatchRequest
from ...models.database import Job
from ..change_sets.access import change_set_model, load_change_set
from ..model.registry import resolve_model_snapshot
from ..workspaces.catalogue import resolve_workspace
from .batches import BatchContext, open_batch_context
from .files import JobFiles
from .inline import batch_parameters, check_change_set_claim, earlier_job, keep_key
from .store import (
    AWAITING,
    cancel_waiting,
    confirm_job,
    job_parameter,
    load_job,
    previewing,
    request_fingerprint,
    start_job,
    store_inputs,
)

# The states a stop request applies to (D28): a job waiting for confirmation is cancelled at once by
# ``request_cancel``, and a finished one has nothing to stop.
CANCELLABLE = ("queued", "running")


def request_stop(session: Session, *where: ColumnElement[bool]) -> int:
    """Ask every queued or running job matching ``where`` to stop; the number asked. A silent bulk
    update the caller commits. A job asked before keeps the time of its first request (SR-D3), so a
    stop pressed twice shows when it was first pressed."""
    return session.execute(
        update(Job)
        .where(Job.state.in_(CANCELLABLE), *where)
        .values(cancel_requested_at=func.coalesce(Job.cancel_requested_at, datetime.now(UTC)))
        .execution_options(synchronize_session=False)
    ).rowcount


def replace_earlier_job(
    session: Session,
    kind: str,
    parameter: str,
    subject: str,
    start: Callable[[], Job],
    *,
    guard: Callable[[], None] | None = None,
    cleanup: Callable[[], None] | None = None,
) -> Job:
    """Start a job of ``kind`` for a subject (a draft, a mapping, a profile: ``parameter`` holds it)
    and ask the earlier one still running to stop: submissions of one subject go one at a time
    (``lock_job_subject``), so the stop sees a job committed meanwhile (0.11 N2, D171). ``guard``
    runs under the lock before anything is stopped, and may refuse; ``cleanup`` after the stop, before
    the start. The caller commits."""
    lock_job_subject(session, kind, subject)
    if guard is not None:
        guard()
    request_stop(session, Job.kind == kind, job_parameter(parameter) == subject)
    if cleanup is not None:
        cleanup()
    return start()


def submit_background_batch(
    session: Session,
    request: BatchRequest,
    *,
    idempotency_key: str | None,
    retention_days: int,
) -> tuple[Job, bool]:
    """Queue the batch and commit; or, for a key seen before, the job it queued. ``True`` marks a
    replayed job."""
    fingerprint = request_fingerprint(request.model_dump(mode="json", exclude_unset=True))
    replayed = earlier_job(session, request, idempotency_key, fingerprint)
    if replayed is not None:
        return replayed, True
    context = open_batch_context(session, request)
    check_change_set_claim(context, request)
    job = start_job(
        session,
        kind="batch",
        workspace_key=context.workspace_key,
        change_set_id=context.change_set.id if context.change_set else None,
        model_release_id=context.model_release_id,
        parameters=batch_parameters(request),
        total=len(request.items),
        retention_days=retention_days,
        queued=True,
        # The version the job claims when its first chunk runs.
        change_set_version=request.expectedChangeSetVersion,
    )
    store_inputs(
        session,
        job,
        [item.model_dump(mode="json", exclude_unset=True) for item in request.items],
    )
    replayed = keep_key(session, context, idempotency_key, fingerprint, job)
    if replayed is not None:
        return replayed, True
    session.commit()
    return job, False


def request_cancel(session: Session, job_id: str, *, files: JobFiles, retention_days: int) -> Job:
    """Ask the worker to cancel the job (D28). One short write: the worker finishes the job, so
    the request never waits for a chunk. A preview waiting for confirmation, which no worker
    claims, is cancelled at once and its file removed (D87)."""
    job = load_job(session, job_id)
    if job.state == "running" and job.kind == "migration" and not previewing(job):
        raise api_error(
            409,
            "JOB_NOT_STOPPABLE",
            f"Job '{job.id}' is a running migration; a confirmed migration commits whole or not "
            "at all and cannot be stopped",
            {"jobId": job.id, "state": job.state},
        )
    # A job read as running may reach awaiting_confirmation before the stop is written (the worker
    # commits the preview meanwhile): then the stop matches no row and the waiting branch runs.
    for _ in range(2):
        if job.state == AWAITING:
            session.refresh(job, with_for_update=True)
            if job.state == AWAITING:
                cancel_waiting(session, job, retention_days=retention_days)
                session.commit()
                files.remove(job.id)
                session.refresh(job)
                return job
        if request_stop(session, Job.sequence_id == job.sequence_id) == 1:
            session.commit()
            session.refresh(job)
            return job
        session.rollback()
        session.refresh(job)
        if job.state != AWAITING:
            break
    raise api_error(
        409,
        "JOB_FINISHED",
        f"Job '{job.id}' is {job.state}; only a queued, running or waiting job can be cancelled",
        {"jobId": job.id, "state": job.state},
    )


def confirm_preview(session: Session, job_id: str) -> Job:
    """Confirm a previewed import (D87) or batch (0.9 K2) and commit: it is queued to run as
    ``stage: execute`` would, an import binding its file again (D81), a batch running its stored
    items. A job confirmed before answers unchanged. Its context is checked again as at submission,
    and a refusal leaves it waiting: a release activated since, a retired workspace, a missing
    change set, or a change set changed since the request's ``expectedChangeSetVersion``."""
    job = load_job(session, job_id)
    sent = "import" if job.kind == "import" else "batch"

    def check(job: Job) -> None:
        try:
            context = open_job_context(session, job)
        except ApiError as error:
            if error.code != "MODEL_RELEASE_CHANGED":
                raise
            raise api_error(
                409,
                "MODEL_RELEASE_CHANGED",
                "The model release this preview ran under is no longer the one its context uses; "
                f"send the {sent} again",
            ) from None
        if context.change_set is not None and context.change_set.version != job.change_set_version:
            raise api_error(
                409,
                "CHANGE_SET_VERSION_CONFLICT",
                f"The change set changed since the {sent} was sent; send it again with the "
                "change set's current version",
                {"currentVersion": context.change_set.version},
            )

    if confirm_job(session, job, check):
        session.commit()
    else:
        session.rollback()
    session.refresh(job)
    return job


def open_job_context(session: Session, job: Job) -> BatchContext:
    """Where the job's next chunk writes, under the release the job pinned.

    A release activated since (live), or a change set moved to another release, is ``409
    model_release_changed``; a workspace retired since is its single write's refusal.
    """
    if job.change_set_id is None:
        workspace = resolve_workspace(session, job.workspace_key, require_active=True)
        snapshot = resolve_model_snapshot(session, workspace.key)
        if snapshot.release_db_id != job.model_release_id:
            raise _release_changed()
        return BatchContext(
            workspace.key, None, snapshot.model, snapshot.release_db_id, snapshot.model_hash
        )
    change_set = load_change_set(session, job.change_set_id, for_update=True)
    if change_set.model_release_id != job.model_release_id:
        raise _release_changed()
    return BatchContext(
        change_set.workspace_key,
        change_set,
        change_set_model(session, change_set),
        change_set.model_release_id,
        None,
    )


def _release_changed():
    return api_error(
        409,
        "MODEL_RELEASE_CHANGED",
        "The model release this job was created under is no longer the one its context uses; "
        "the job stopped, and the items it applied before stay applied",
    )
