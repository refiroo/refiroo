---
title: Migrations
description: Review conversions, renamed definitions and removals before switching a workspace’s model.
reader: model-admin
---

Use a migration when a workspace's records do not fit a selected model release unchanged.
The preview checks every record and lists conversions, type changes, created items, removals and
items that must be fixed. Workspace data stays unchanged until you confirm. You need **Model release** in the workspace;
background jobs and model administration must be available. Publication also needs the normal
data permissions and any required approval.

Start from the editor when a draft changes stored data, or from
[Change a workspace’s model](/docs/guide/model/change-a-workspaces-model/) for an installed release.
Follow [Migrate a workspace](/docs/guide/model/migrate-a-workspace/) to review and confirm.

## From an editor step to a migration

The editor applies changes to released elements, including key changes, moves, splits, merges,
removals and tighter rules. **History** marks steps that affect stored data **Needs a migration**;
a released key change needs one even with no records. Undo takes that step's part out of the
proposed migration; redo restores it. Saving a draft does not convert live data.

In **Install and activate…** or **Apply to this workspace…**, **Activation needs a migration**
states what the draft proposes. Review the steps, where records go, counts of records moving,
records and relationships created, and refused items. Each released key change warns that
integrations naming it must change and names the consumer APIs of the base release that use it.

**Install … and preview the migration…** installs the release and opens the migration page.
From Apply, use **Preview what happens to the records…**. The release is installed but the
workspace keeps its current release until you confirm the migration.

**What the draft proposes** opens filled in from the draft's remaining steps and the two models.
Its rows show **Records of**, **Become**, **In**, **Under** and **Records**, with a **Proposed** mark
for the draft's choice. Split, list-conversion and relationship-key changes appear beneath the rows.
Change **Become** to review another destination type, or **Not kept**; each choice previews again
without editing the draft. Check the new outcome before continuing.

![Migration preview with a Proposed destination row and outcome counts](/docs/screens/model-migration-proposed.png)

*Above: the draft proposes moving 12 Stop code records from Network to the top level of Systems. The row is marked Proposed, and Type changed counts 12 records; nothing has changed yet.*

## What the preview means

While the preview runs, the page says **Nothing has changed yet.** The progress bar fills by
four steps: **Converting every item**, **Laying it over the data**, **Checking every record**
and **Listing what changes**. The line beneath names the current step, such as **Step 3 of 4 ·
Checking every record**, with the completed and remaining steps beside it. Every record is
checked, not a sample; the bar shows steps rather than a count of records.

Before work starts, **Waiting to start…** appears with a moving band; once starting, the
line may say **Starting…** until a step is reported. The stripes and band stop moving when
your device's reduced-motion preference is on. You can leave the page; the preview keeps
running. For a preview involving a change set, its banner shows where the preview is.

![A running change-set move preview with its progress bar and current step](/docs/screens/move-preview-running.png)

*Above: the Graubünden change-set preview shows Step 1 of 4 · Converting every item.
Nothing has changed yet; the line below the bar points back to the change set for progress.*

| Outcome | What to review |
| --- | --- |
| Converted | Values changed to the target definition's value type. Inspect before and after. |
| Type changed | Records kept under a new type, with their IDs and history. |
| Created | Records and relationships a split or list conversion creates. Shown when the migration creates them. |
| Removed | Records, values or relationships lost if you explicitly accept removal. |
| Must be fixed | Items blocking confirmation, such as missing required values or relationships, duplicate unique values or invalid parents. |

For each missing type or field, **Became …** says which target definition replaces it.
**Not kept** removes that type's records and relationships, or that field's values. Choices are
not merely labels: each starts a new preview. The page explains what is kept and what is removed.
Do not accept removal until you have inspected its individual items. While any item
**Must be fixed**, confirmation stays disabled and the loss-acceptance checkbox is hidden.
After those blockers are resolved, a preview with removals offers the acceptance checkbox.

![Migration review with missing-element choices and outcome counts](/docs/screens/model-migration-review.png)

After confirmation, the same bar follows the move's own steps: **Converting every item**
and **Applying the changes**. A workspace move that also publishes a change set has a third
step, **Publishing the change set**. **Cancel the preview** is no longer offered while the
confirmed move runs.

The data conversion and workspace release switch succeed together. A failed execution does not
leave half a migration. A model release installed before this flow can remain installed even
when migration fails. Record history keeps what was removed; that is an audit trail, not an undo button.
Open change sets stay on their previous release until moved or discarded. Publications remain fixed.

## Cancellation, waiting and stale results

**Cancel the preview** asks a running preview to stop at its next step. It ends as cancelled
and does not wait for confirmation; no move is applied. For a preview involving a change set,
you can also cancel from its banner. **Cancel** leaves a reviewed preview unapplied.
The preview may briefly make writes to the live records it checks wait. Let it finish or cancel
before retrying a waiting edit. Leaving the page alone does not stop its background job.

Confirmation is bound to the reviewed workspace and data versions. After an intervening edit,
publication or model change, a stale-review notice asks for **Preview again**. Nothing was
migrated by the refused confirmation. Review every refreshed outcome before confirming again.
**Not migrated** and **Something went wrong** require reading the failure and correcting its
cause; they are not successful migration results.

## Change sets on another release

A change set can move to **the release its workspace currently runs**. When the releases differ,
its banner says **This change set cannot be published yet** and shows **This change set** and
**Live data** version chips. The bar has no **Publish** or **Submit for publication** until the
versions match. **Update change set** in the **Update the change set** card opens the same review
for its content. The page says nothing live changes. You can leave it and return to the
change set: its banner shows the job, its direction, **Queued** or **Checking** and the same
progress bar. When it shows **Ready**, four chips summarise converted values, records changing
type, removals and items to fix first. **Review and move** opens the preview again;
**See what to fix** appears instead if items block confirmation. Confirmation
converts its content and updates its base and release together against current live records.
Conflicting authored records, relationships or mapping sets block the move. Open the resulting
change set with **Open the change set to publish it**, review it and validate before publishing normally.

Alternatively, **Move workspace and publish** in the banner's **Move the workspace back** card
previews migrating the workspace to the change set's release and publishing that change set
in one step. The review explicitly says **Then publishes …** and
the confirmation says **Migrate and publish**. Required approval and publication conflicts still
apply; neither migration nor publication succeeds alone. This preview also appears in the
change-set banner while it runs; when ready, **Review and publish** opens it again, or
**See what to fix** if blocked. Review the named publication afterwards.

While either job is queued, running or waiting for confirmation, the banner hides both move
cards and **Discard change set**, including **Discard** in **More change set actions**.
**Cancel the preview** leaves the move unapplied. Cancellation, failure or expiry restores
the available actions with a line explaining what happened. Anyone permitted to read the job
can follow it through the change set; someone who can only view it sees no action buttons.

Jobs retain the actual counts and item outcomes, with refused items prominent. Open only links
your permissions allow and compare the actual result with the preview. For moving data between
two workspaces instead, see [Model mappings](/docs/model/model-mappings/).

Value conversion uses supported source and target value-type pairs. A value that has no valid
conversion is listed as a loss; the preview does not invent a conversion for every pair of types.
Inspect those items before accepting removal. Activation can also suspend the selected workspace's
consumer subscriptions that its new contract no longer serves; other workspaces' subscriptions
are unaffected. Coordinate changed contracts with their owners before confirming.

## What the migration carries

- A renamed type or a merged type keeps its records under the resulting type. Renamed attributes
  carry their values to the new definitions. A relation type's new key carries its relationships.
- A type moved to another application takes its records to the application named by the draft,
  including when several applications list the type. A type the target release still has never
  loses its records: with no named application they go to the one application that lists the type,
  or the one that lists it newly; when several qualify the preview refuses them under **Must be
  fixed** and a mapping's application chooses. Moving from containment to the top level
  removes the old parent and its containment relationship. Under different parent types, records
  whose existing parent is no longer allowed appear under **Must be fixed**.
- A split creates a related record of the new type for each source record holding at least one
  moved value. It carries the selected values there. With **Many to one**, source records with
  identical moved values share one new record. The first moved value supplies its name, falling
  back to the source record's name. A source record holding none of those values gets no new record.
- A list conversion creates one list record per distinct value, named by that value, and connects
  each source record to its list record. The values leave the source records.
- Moving an attribute attachment to a different type removes its values from the original type's
  records. The preview lists this as loss: the destination type has different records, so moving
  the definition cannot transfer those values to them.
- Tighter requirements, number limits, value types and bounds are checked against stored data.
  Records breaking the target rules appear under **Must be fixed**; values that cannot convert
  appear as loss. Removing definitions also lists the lost content for explicit acceptance.

**Example:** a stop-code type that stood under stops in Network can move to the top level of
Systems. Its records keep their identities and values in Systems and lose their old stop parents.
This is one configuration of the same move available to any model.

To return to an earlier release, select that release and review its compatibility or migration.
This does not automatically recover content removed by an earlier migration.

## A move proposed by the assistant

A [model change from words](/docs/model/ai-model-changes/) can prepare whole-type mappings
for this preview. You still inspect and confirm the migration yourself; no change set is
created for a whole-type move. For an AI-written account, ask in the activation or Apply
dialog before coming here: [Explain a model change](/docs/guide/model/explain-a-model-change/).
The migration page itself lists conversions, removals and refusals without an AI account.
