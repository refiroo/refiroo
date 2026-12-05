# UI2 guide: a change set shows its own move while it runs

Read `guide/AGENTS.md`. Readers: people who prepare and publish change sets (data stewards) and model administrators.
Write plain prose; no package or decision numbers.

Screens file: `UI2.screens.json`

## Why

Moving a change set to the live release (the banner's **Update change set**), or moving the workspace to the change
set's release (**Move workspace and publish**), starts a preview that runs as a job. Until now the only way to it was the
button that started it: a person who left the preview page could not find it again, the banner still offered both
buttons, and the preview page showed a grey loading placeholder. Now the change set shows its own job, and the preview
page has a visible progress bar. The code wins over this text wherever they differ:
- the banner: `frontend/src/features/workspaces/ChangeSetMigration.tsx` and `ChangeSets.tsx` (the section `model-mismatch`);
- the bar and its step line: `frontend/src/ui/MigrationProgress.tsx`, `JobProgress.tsx`; the chips: `ui/MigrationCounts.tsx`;
- the preview page: `frontend/src/features/model-admin/MigrationPage.tsx`.

## What the product does now (check each point in the code)

- While the preview of a move is queued or running, the banner of the change set shows that job in place of the two cards:
  the heading "The change set is being checked against ‹version›" (for the workspace's move: "The workspace move to
  ‹version› is being checked"), the sentence "Nothing has changed yet. The check keeps running if you leave; this change set
  shows where it is, and opens the preview when it is ready.", the job's card with its direction chip, its state (Queued,
  Checking), **Cancel the preview** and a progress bar. The bar fills by the preview's four steps and says which one runs:
  "Step 3 of 4 · Checking every record", with the steps beside it (converting, laying it over the data, checking, listing).
  Until the first step starts, the bar shows a band moving along it and "Waiting to start…". The preview checks the whole
  set inside the database in these few steps, so there is no record count. There is no link to the preview page meanwhile:
  it would show the same bar.
- The two buttons **Update change set** and **Move workspace and publish**, and **Discard change set** (on the banner and in
  the **More change set actions** menu), are not shown while the job is queued, running or waiting for confirmation: none of
  them could succeed, since the job holds the change set.
- When the preview is ready (waiting for confirmation), the banner says "The preview is ready: review it and move the change
  set" ("…and move the workspace" for the workspace's move) and "Every record was checked. Nothing has changed yet; the move
  happens when you confirm it on the preview.", shows the state **Ready**, four chips with what the preview found in the
  preview page's words (values converted, records that change type, items removed, items to fix first; "nothing …" in green
  when there are none, the items to fix in red) and the buttons **Review and move** (**Review and publish** for the
  workspace's move), which opens the preview page, and **Cancel the preview**. When items must be fixed first, the button
  reads **See what to fix**.
- When the job fails, is cancelled or expires, the two buttons and Discard come back, with one line above them: "The last
  preview was cancelled." / "The last preview stopped: ‹the reason›." / "The last preview expired before it was used."
- Whoever may read the job sees it in the banner, not only the person who started it. Someone who only views the change set
  sees the job without the buttons.
- A cancel pressed while a preview runs now ends it at its next step; the job is cancelled and never waits for confirmation.
- The preview page (Settings › Model, the move or the migration) shows the same bar with the step in place of the grey
  placeholder, in the running state and while the move itself runs. Its line under the bar, for a preview that names a change
  set, reads "Every record is checked, not a sample. You can leave this page; the change set shows where the preview is."
  (a workspace migration without a change set keeps "You can leave this page; the preview keeps running.").
- The bar is the app's one job bar: a 10 px track, an indigo-to-violet fill with moving stripes, a moving band when there
  is no value; with reduced motion turned on the stripes and the band stop. The job page, the bulk-change dialog, the
  assistant task page and the move editor's pages draw it the same way now.

## What to do

Update the pages that describe moving a change set to the live release and migrating a workspace. Keep every other sentence;
add or change only what these points describe. Neutral wording; the example is the change set "December 2026 timetable
change" or a generic change set.
- `src/content/docs/guide/use/prepare-under-the-next-model-version.md`: the steps after **Update change set** (the preview
  runs; leaving and coming back through the change set; the ready preview and **Review and move**; cancelling), with the
  pictures below.
- `src/content/docs/use/change-sets.md`: the section "Model-version actions on the banner": the banner shows the move's
  job; what is hidden meanwhile; what a failed or cancelled preview leaves.
- `src/content/docs/model/migrations.md`: the sections on previewing a migration and on change sets on another release: the
  progress bar and its four steps (and an execution's own steps), the way back through the change set, cancelling a running
  preview.

## Pictures (taken, in `guide/public/screens/`; look at each, then reference it as `![…](/docs/screens/<name>.png)`)

- `change-set-move-running`: the change set's banner while the preview runs: the job in place of the two cards, with the bar
  and "Step 1 of 4". Use it in `use/change-sets.md` and in the guide, with a caption that says what to look at.
- `change-set-move-ready`: the banner when the preview is ready: the state Ready, Review and move, the four chips.
- `move-preview-running`: the preview page with the bar and its step. Use it in the guide and in `model/migrations.md`.
No older picture shows these states.

## Files you may edit
- `src/content/docs/guide/use/prepare-under-the-next-model-version.md`
- `src/content/docs/use/change-sets.md`
- `src/content/docs/model/migrations.md`
