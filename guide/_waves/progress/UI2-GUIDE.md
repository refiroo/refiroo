# UI2 guide progress

## 2026-12-03T10:45:25+01:00

Finished `guide/src/content/docs/guide/use/prepare-under-the-next-model-version.md`. Added running and ready preview steps, the route back through the change set, cancellation and recovery, with all three supplied pictures and captions. Checked labels against the frontend; no steering file exists and no uncertainty remains for this page.

## 2026-12-03T10:45:54+01:00

Finished `guide/src/content/docs/use/change-sets.md`, limited to “Model-version actions on the banner”. It covers running and ready jobs, both move directions, findings, shared visibility, hidden actions, cancellation and stopped-preview messages, with running and ready screenshots. Rechecked steering: no file exists; no uncertainty remains for this section.

## 2026-12-03T10:46:20+01:00

Finished `guide/src/content/docs/model/migrations.md`. Added the four preview steps, waiting and reduced-motion behavior, the confirmed move’s two or three steps, cancellation at the next step, and return through the change-set banner; included the supplied preview-page picture. Checked execution steps and cancellation against the engine as well as frontend labels; no steering file exists and no uncertainty remains.

## 2026-12-03T10:47:02+01:00

Validation finished. `GUIDE_OUT=_build/UI2-GUIDE npm run build` in `guide/` passed (259 pages, 3.77 seconds); output is in `guide/_coverage/notes/UI2-GUIDE/build.log`. Inspected the scoped diff; `git diff --check` passed for the assigned pages and progress file. A focused check of the built HTML confirmed that all screenshot references on the three pages resolve and the task guide renders eight numbered steps.

Reused the supplied pictures: `change-set-move-running.png` (banner, Checking, direction, version chips and Step 1 of 4), `change-set-move-ready.png` (banner, Ready, Review and move and four findings), and `move-preview-running.png` (preview page, Nothing has changed yet, progress step, return-through-change-set message and Cancel the preview). No additional pictures needed. No unresolved uncertainties or apparent product defects found in this scope. Validation covers documentation compilation, references and source agreement; no live application or browser interaction tests were run.

