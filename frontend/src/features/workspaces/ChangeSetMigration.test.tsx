import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "@/api/client";
import type { ChangeSet, Job } from "@/types";
import { permissionsFixture } from "@/test/permissions";
import * as workspaceContext from "@/state/WorkspaceDataContext";
import { ChangeSetActions } from "@/features/workspaces/ChangeSets";

vi.mock("@/state/useMe", () => ({ useMe: () => ({ id: "u-ana", kind: "user", name: "Ana Varga" }) }));
vi.mock("@/api/eventStream", () => ({ openEventStream: () => ({ addEventListener: vi.fn(), close: vi.fn() }) }));

const older: ChangeSet = {
  id: "change-set-1",
  workspaceKey: "west",
  name: "Change set one",
  modelReleaseId: "release-older",
  modelReleaseKey: "rdm-starter",
  modelReleaseVersion: "0.6.0",
  source: "currentLive",
  derivedFromPublicationId: null,
  version: 7,
  createdAt: "2026-09-14T00:00:00Z",
  updatedAt: "2026-09-14T00:00:00Z",
  createdBy: null,
} as ChangeSet;

const counts = { conversion: 6, reclassified: 2, loss: 0, refused: 0 };

function job(overrides: Partial<Job> = {}): Job {
  return {
    id: "job-1",
    kind: "migration",
    workspaceKey: "west",
    changeSetId: older.id,
    state: "running",
    stage: null,
    step: { key: "checking", number: 3, of: 4 },
    progress: { total: null, processed: 0 },
    parameters: { moves: "changeSet", targetReleaseId: "release-active" },
    error: null,
    confirmedAt: null,
    cancelRequestedAt: null,
    migration: null,
    ...overrides,
  } as Job;
}

function show(
  found: Job | undefined,
  props: { canMove?: boolean; canMigrate?: boolean } = { canMove: true },
  read?: Promise<unknown>,
) {
  vi.spyOn(api, "workspace").mockResolvedValue({ key: "west", label: "West office" } as never);
  vi.spyOn(api, "jobs").mockReturnValue(
    (read ?? Promise.resolve({ items: found ? [found] : [], nextCursor: null })) as never,
  );
  vi.spyOn(workspaceContext, "useWorkspaceData").mockReturnValue({
    permissions: permissionsFixture("west"),
    api,
    changeSet: older,
    activeModelReleaseId: "release-active",
    activeModelReleaseLabel: "west-model 0.7.0",
    warning: "",
    refresh: vi.fn().mockResolvedValue(older),
  } as never);
  const reviewed = vi.fn();
  render(
    <ChangeSetActions
      readOnly={false}
      onExit={vi.fn()}
      onModelChanged={vi.fn()}
      onMigrationStarted={reviewed}
      {...props}
    />,
  );
  return reviewed;
}

afterEach(() => vi.restoreAllMocks());

const banner = () => screen.findByRole("region", { name: "Model version mismatch" });

describe("a change set's own migration job in its banner (UI2)", () => {
  it("shows a running preview in place of the cards, with its step and only Cancel the preview", async () => {
    show(job());
    const region = await banner();
    expect(await within(region).findByText("The change set is being checked against 0.7.0")).toBeVisible();
    expect(within(region).getByText("Step 3 of 4 · Checking every record")).toBeVisible();
    expect(within(region).getByRole("progressbar", { name: "Preview steps" })).toBeInTheDocument();
    expect(within(region).getByText(/The check keeps running if you leave/)).toBeVisible();
    expect(within(region).getByRole("button", { name: "Cancel the preview" })).toBeVisible();
    expect(within(region).queryByRole("button", { name: /Review/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Update change set" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Discard change set" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "More change set actions" }));
    expect(screen.queryByRole("menuitem", { name: "Discard" })).not.toBeInTheDocument();
  });

  it("shows a queued preview as waiting, without a step", async () => {
    show(job({ state: "queued", step: null }));
    expect(await screen.findByText("Waiting to start…")).toBeVisible();
    expect(screen.getByText("Queued")).toBeVisible();
  });

  it("cancels the preview from the banner", async () => {
    show(job());
    const cancel = vi.spyOn(api, "cancelJob").mockResolvedValue(job({ state: "cancelled", step: null }));
    fireEvent.click(await screen.findByRole("button", { name: "Cancel the preview" }));
    await waitFor(() => expect(cancel).toHaveBeenCalledWith("job-1"));
    expect(await screen.findByText("The last preview was cancelled.")).toBeVisible();
    expect(await screen.findByRole("button", { name: "Update change set" })).toBeVisible();
  });

  it("shows a ready preview with the preview page's words and opens it", async () => {
    const reviewed = show(job({ state: "awaiting_confirmation", step: null, migration: { counts } as never }));
    expect(await screen.findByText("The preview is ready: review it and move the change set")).toBeVisible();
    expect(screen.getByText("6 values converted")).toBeVisible();
    expect(screen.getByText("2 records change type")).toBeVisible();
    expect(screen.getByText("nothing removed")).toBeVisible();
    expect(screen.getByText("nothing to fix first")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Review and move" }));
    expect(reviewed).toHaveBeenCalledWith("job-1");
    expect(screen.queryByRole("button", { name: "Update change set" })).not.toBeInTheDocument();
  });

  it("offers See what to fix when items must be fixed first", async () => {
    show(
      job({ state: "awaiting_confirmation", step: null, migration: { counts: { ...counts, refused: 3 } } as never }),
    );
    expect(await screen.findByText("3 items must be fixed first")).toBeVisible();
    expect(screen.getByRole("button", { name: "See what to fix" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "Review and move" })).not.toBeInTheDocument();
  });

  it("names the workspace move as Review and publish", async () => {
    show(
      job({
        state: "awaiting_confirmation",
        step: null,
        parameters: { targetReleaseId: "release-older" },
        migration: { counts } as never,
      }),
      {
        canMigrate: true,
      },
    );
    expect(await screen.findByRole("button", { name: "Review and publish" })).toBeVisible();
    expect(screen.getByText("Move the workspace back")).toBeVisible();
  });

  it("gives the cards back with one line when the last preview failed", async () => {
    show(
      job({ state: "failed", step: null, error: { code: "MIGRATION_FAILED", message: "The move changed nothing." } }),
    );
    expect(await screen.findByText("The last preview stopped: The move changed nothing.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Update change set" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Discard change set" })).toBeVisible();
  });

  it("says nothing of a stopped job that aimed at another release, or of a move that completed and expired", async () => {
    show(job({ state: "cancelled", step: null, parameters: { moves: "changeSet", targetReleaseId: "release-other" } }));
    expect(await screen.findByRole("button", { name: "Update change set" })).toBeVisible();
    expect(screen.queryByText(/The last/)).not.toBeInTheDocument();
    cleanup();
    show(job({ state: "expired", step: null, confirmedAt: "2026-12-01T00:00:00Z" }));
    expect(await screen.findByRole("button", { name: "Update change set" })).toBeVisible();
    expect(screen.queryByText(/The last/)).not.toBeInTheDocument();
  });

  it("calls a failed confirmed run a move, and an expired unused preview expired", async () => {
    show(
      job({
        state: "failed",
        step: null,
        confirmedAt: "2026-12-01T00:00:00Z",
        error: { code: "MIGRATION_FAILED", message: "Nothing was moved." },
      }),
    );
    expect(await screen.findByText("The last move stopped: Nothing was moved.")).toBeVisible();
    cleanup();
    show(job({ state: "expired", step: null }));
    expect(await screen.findByText("The last preview expired before it was used.")).toBeVisible();
  });

  it("offers neither a card nor Discard until the job has been read, and offers them if the read fails", async () => {
    let fail: (cause: unknown) => void = () => undefined;
    show(undefined, { canMove: true }, new Promise((_, reject) => (fail = reject)));
    await banner();
    expect(await screen.findByText("This change set cannot be published yet")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Update change set" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Discard change set" })).not.toBeInTheDocument();
    fail(new Error("offline"));
    expect(await screen.findByRole("button", { name: "Update change set" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Discard change set" })).toBeVisible();
  });

  it("is the banner as it was when there is no job to show", async () => {
    show(undefined);
    expect(await screen.findByRole("button", { name: "Update change set" })).toBeVisible();
    expect(screen.getByText("This change set cannot be published yet")).toBeVisible();
    expect(screen.queryByText(/The last preview/)).not.toBeInTheDocument();
  });
});
