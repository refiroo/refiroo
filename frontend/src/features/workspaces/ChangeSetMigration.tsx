/**
 * A change set's own migration job inside its version-mismatch banner (UI2): the move of the change
 * set to the live release (0.11 V3) or the workspace's move that publishes it (V2). While the job is
 * queued, running or waiting for confirmation, the banner shows it in place of the two cards; the
 * way back to its preview is here, not under Settings.
 */

import { useEffect, useState } from "react";
import { api } from "@/api/client";
import { useFollowedJob } from "@/state/useFollowedJob";
import { MigrationCountChips } from "@/ui/MigrationCounts";
import { MigrationProgress } from "@/ui/MigrationProgress";
import type { Job } from "@/types";

/** A migration job that holds the change set: the cards and Discard stay away while it exists. */
export function holdsChangeSet(job: Job | undefined): job is Job {
  return job !== undefined && ["queued", "running", "awaiting_confirmation"].includes(job.state);
}

/** The newest migration job naming the change set, followed while it runs (UI2-D1, D5). Reads what the caller may read. */
export function useChangeSetMigration(changeSetId: string | undefined, enabled: boolean, onMoved: () => void) {
  const followed = useFollowedJob(undefined, {
    onChange: (next) => {
      if (next.state === "completed") onMoved();
    },
  });
  const { setJob } = followed;
  // The change set whose first read has settled, whether it answered or failed.
  const [settled, setSettled] = useState<string>();
  useEffect(() => {
    if (!changeSetId || !enabled) return;
    let active = true;
    Promise.resolve()
      .then(() => api.jobs(undefined, { changeSetId, kind: "migration", pageSize: 1 }))
      .then(
        (page) => {
          if (!active) return;
          setJob(page.items[0]);
          setSettled(changeSetId);
        },
        () => active && setSettled(changeSetId),
      );
    return () => {
      active = false;
    };
  }, [changeSetId, enabled, setJob]);
  const job = followed.job?.changeSetId === changeSetId ? followed.job : undefined;
  return { job, setJob, loaded: settled === changeSetId };
}

/** Whether the job moves the workspace (V2) rather than the change set (V3). */
const movesWorkspace = (job: Job) => job.parameters.moves !== "changeSet";

/** The banner's heading and sentence for a job that holds the change set. */
export function migrationWords(job: Job, versions: { live?: string; changeSet: string }) {
  const workspace = movesWorkspace(job);
  const target = workspace ? versions.changeSet : (versions.live ?? "the live version");
  if (job.state === "awaiting_confirmation") {
    return {
      title: `The preview is ready: review it and move the ${workspace ? "workspace" : "change set"}`,
      text: workspace
        ? "Every record was checked. Nothing has changed yet; the move and the publication happen when you confirm it on the preview."
        : "Every record was checked. Nothing has changed yet; the move happens when you confirm it on the preview.",
    };
  }
  if (job.confirmedAt) {
    return {
      title: workspace
        ? `The workspace is being moved to ${target} and the change set published`
        : `The change set is being moved to ${target}`,
      text: workspace
        ? "The data and the release switch together; until then nothing changes."
        : "The change set's content and its release change together; until then nothing changes.",
    };
  }
  return {
    title: workspace
      ? `The workspace move to ${target} is being checked`
      : `The change set is being checked against ${target}`,
    text: "Nothing has changed yet. The check keeps running if you leave; this change set shows where it is, and opens the preview when it is ready.",
  };
}

const STATE_WORDS: Record<string, string> = { queued: "Queued", running: "Checking", awaiting_confirmation: "Ready" };

export function ChangeSetMigration({
  job,
  changeSetVersion,
  liveVersion,
  works,
  pending,
  onReview,
  onCancel,
}: {
  job: Job;
  changeSetVersion: string;
  liveVersion?: string;
  /** The person may work on the change set: the buttons are theirs. */
  works: boolean;
  pending: boolean;
  /** Opens the preview page; absent where the person cannot act on it. */
  onReview?: (jobId: string) => void;
  onCancel: (job: Job) => void;
}) {
  const workspace = movesWorkspace(job);
  const waiting = job.state === "awaiting_confirmation";
  const executing = Boolean(job.confirmedAt) && !waiting;
  const counts = job.migration?.counts;
  const blocked = Boolean(counts?.refused);
  const live = liveVersion ?? "live";
  const direction = workspace ? `${live} → ${changeSetVersion}` : `${changeSetVersion} → ${live}`;
  const state = executing ? "Moving" : (STATE_WORDS[job.state] ?? job.state);
  return (
    <article
      className={`model-mismatch-job ${workspace ? "move" : "update"}${waiting ? " ready" : ""}`}
      aria-live="polite"
    >
      <div className="model-mismatch-job-head">
        <h3>
          {workspace ? "Move the workspace back" : "Update the change set"}
          <span className="model-mismatch-direction">{direction}</span>
          <span className={`migration-state ${waiting ? "ok" : "run"}`}>{state}</span>
        </h3>
        {works && !executing && (
          <div className="model-mismatch-job-acts">
            {waiting && onReview && (
              <button type="button" className="primary" onClick={() => onReview(job.id)}>
                {blocked ? "See what to fix" : workspace ? "Review and publish" : "Review and move"}
              </button>
            )}
            {!job.cancelRequestedAt && (
              <button type="button" className="secondary" disabled={pending} onClick={() => onCancel(job)}>
                Cancel the preview
              </button>
            )}
          </div>
        )}
      </div>
      {waiting && counts && <MigrationCountChips counts={counts} />}
      {!waiting && <MigrationProgress job={job} label={executing ? "Move steps" : "Preview steps"} />}
    </article>
  );
}

/**
 * One line when the last preview (or move) stopped, where the cards are back: why, in the job's own words. Only for a
 * job that aimed at the release this mismatch needs: the live one for the change set's move, the change set's own for
 * the workspace's. A move that completed and later expired is not a stop.
 */
export function stoppedPreview(
  job: Job | undefined,
  releases: { live?: string; changeSet: string },
): string | undefined {
  if (!job) return undefined;
  const target = job.parameters.targetReleaseId;
  if (target !== (movesWorkspace(job) ? releases.changeSet : releases.live)) return undefined;
  const what = job.confirmedAt ? "move" : "preview";
  if (job.state === "failed") return `The last ${what} stopped: ${job.error?.message ?? "it failed."}`;
  if (job.state === "cancelled") return `The last ${what} was cancelled.`;
  if (job.state === "expired" && !job.confirmedAt) return "The last preview expired before it was used.";
  return undefined;
}
