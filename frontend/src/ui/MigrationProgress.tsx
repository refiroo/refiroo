/**
 * A running migration's or move's bar (UI2-D6): the app's one job bar, filled by the job's steps,
 * with the step named under it. A job that has not started a step shows the moving band.
 */

import { JobProgress } from "@/ui/JobProgress";
import type { Job } from "@/types";

interface StepWords {
  /** The step's line: "Checking every record". */
  line: string;
  /** In the trail, once it is done. */
  past: string;
  /** In the trail, the step that runs and the ones still to come. */
  now: string;
}

const STEPS: Record<string, StepWords> = {
  converting: { line: "Converting every item", past: "converted", now: "converting" },
  overlaying: { line: "Laying it over the data", past: "laid over the data", now: "laying it over the data" },
  checking: { line: "Checking every record", past: "checked", now: "checking" },
  listing: { line: "Listing what changes", past: "listed", now: "listing" },
  applying: { line: "Applying the changes", past: "applied", now: "applying" },
  publishing: { line: "Publishing the change set", past: "published", now: "publishing" },
};

/** A preview's four steps, an execution's two or three; the job names its place, not its list. */
const PREVIEW = ["converting", "overlaying", "checking", "listing"];
const EXECUTION = ["converting", "applying", "publishing"];

function trailOf(of: number): string[] {
  return of === PREVIEW.length ? PREVIEW : EXECUTION.slice(0, of);
}

export function MigrationProgress({ job, label }: { job: Job; label: string }) {
  const step = job.state === "running" ? job.step : null;
  const words = step ? STEPS[step.key] : undefined;
  if (!step || !words) {
    return (
      <JobProgress label={label} role="text">
        <span className="job-progress-line">
          <b>{job.state === "queued" ? "Waiting to start…" : "Starting…"}</b>
        </span>
      </JobProgress>
    );
  }
  const trail = trailOf(step.of);
  return (
    <JobProgress label={label} processed={step.number - 0.5} total={step.of} role="text">
      <span className="job-progress-line">
        <b>
          Step {step.number} of {step.of} · {words.line}
        </b>
        <span>
          {trail.map((key, index) => {
            const item = STEPS[key];
            const text = index + 1 < step.number ? item.past : item.now;
            const first = index === 0 ? text.charAt(0).toUpperCase() + text.slice(1) : text;
            return (
              <span key={key}>
                {index > 0 && " · "}
                {index + 1 === step.number ? <b>{first}</b> : first}
              </span>
            );
          })}
        </span>
      </span>
    </JobProgress>
  );
}
