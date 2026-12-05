---
title: Prepare under the next model version
description: Coordinate a proposal’s model release with the workspace before publishing.
reader: steward
---

A change set can use an installed release while Live still uses another. Coordinate this
with a model administrator. See [Change sets](/docs/use/change-sets/) and
[Migrations](/docs/model/migrations/) for the reviewed conversion process.

1. When creating a change set, open **Options**, then choose **Model version** if your Model release access and the available releases offer a choice. The starting
   records must fit it. A refusal leaves Live unchanged; inspect the named incompatibilities.
2. In an editable change set, use **More change set actions › Change model version** to choose
   a **Target release** where the existing content fits without a conversion. Resolve unsaved
   input before switching. Wait for the new model to load before editing further.
3. If the releases differ, read **This change set cannot be published yet**. The **This change set**
   and **Live data** chips show the two model versions. The bar has no **Publish** or **Submit for
   publication** until they match. In the **Update the change set** card, **Update change set**
   previews converting your proposal to the workspace's release, with no change to Live.
4. While the preview runs, the page says **Nothing has changed yet.** A progress bar names
   the current step, from **Converting every item** through laying it over the data and
   checking every record to listing what changes. Every record is checked, not a sample.
   You can leave this page and return to the change set to follow its progress.

   ![The move preview running, with a progress bar and Step 1 of 4 · Converting every item](/docs/screens/move-preview-running.png)

   *Above: the preview for a change set in the Graubünden workspace is converting every item.
   The line below the bar explains that you can leave and follow the preview through the change set.*

   In the change set, the banner says **The change set is being checked against** the target
   version. Its two version chips remain visible. **Update the change set** now shows the job,
   its direction, **Queued** or **Checking**, and the same progress bar. The two move cards
   and **Discard change set**, including **Discard** in **More change set actions**, stay
   hidden while the preview runs or waits for confirmation.

   ![The change-set banner showing the running preview instead of the two move cards](/docs/screens/change-set-move-running.png)

   *Above: the Graubünden change set is being checked against version 1.8.2. Look for Checking,
   the direction from 1.8.1 to 1.8.2, and Step 1 of 4 below the bar.*

5. When ready, the banner says **The preview is ready: review it and move the change set**.
   The job shows **Ready** and four chips summarising converted values, records that change
   type, removals and items to fix first. Choose **Review and move** to open the preview.
   If there are blocking items, choose **See what to fix** instead.

   ![The change-set banner with Ready, Review and move and four preview findings](/docs/screens/change-set-move-ready.png)

   *Above: the Graubünden preview is ready. The four green chips show that nothing needs
   converting, changing type, removing or fixing first. Review and move opens the review;
   the move still needs confirmation there.*

6. Review converted values, changed types, removals and items requiring a fix. Resolve refusals
   and explicitly accept losses before confirming **Move change set**. If the review is stale,
   choose **Preview again**. This move needs background jobs and suitable change-set rights.
   It does not publish: choose **Open the change set to publish it**, then publish as usual.
7. In the **Move the workspace back** card, **Move workspace and publish** previews moving the workspace to the proposal's
   release. It needs model-release and publication rights and follows the same approval policy
   as publication. Have the responsible model administrator review it. **Migrate and publish**
   changes the workspace and publishes together, or does neither. The change-set banner follows
   this preview too: when ready, choose **Review and publish**, or **See what to fix** if blocked.
8. To stop either preview, choose **Cancel the preview** on the preview page or the change-set
   banner. A running preview stops at its next step and does not wait for confirmation.
   No move is applied. The available move cards and discard action return. If the preview
   fails or expires, they also return with a line explaining what happened; read any failure
   reason before starting another preview.

When no move is in progress or awaiting confirmation, only the cards available to you appear. Each card's direction chip shows the move from one
version to the other. If the work is no longer needed, **Discard change set** on the banner
opens a confirmation. Someone who can only view the change set sees the explanation and
version chips, without cards or a discard button. If they may read the move’s job, they also
see its progress and findings, without action buttons.

![A change set under another model version, with two version chips, two action cards and Discard change set](/docs/screens/change-set-model-banner.png)

*Above: the Graubünden reference data in a change set on version 1.8.1 while Live uses 1.8.2.
Compare the two version chips and the directions on the cards. The bar above has no Publish
button; Discard change set is below the cards. No action has been chosen.*

A submitted change set is frozen, including release changes. Its submitter or an authorised
approver must withdraw the request before editing. A changed model reload clears obsolete list
positions and can open another declared view if the old page disappeared. If the release change
succeeded but refreshing failed, reload and check the pinned release before saving; repeating
the move blindly is not recovery.
