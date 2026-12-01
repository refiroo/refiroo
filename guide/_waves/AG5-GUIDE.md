# AG5 guide: assistants remove in their own change set

Read `guide/AGENTS.md`. Readers: integrators who connect an assistant over MCP, and administrators who read what an
assistant may do. Write plain prose; no package or decision numbers. The code wins over this text wherever they differ.

## Why

An MCP assistant could add and change rows in its own change set but could not take anything out, so it could not
correct a mistake or prepare a change that moves something (remove the old relationship, add the new one). Four tools
now join the change-set tools. The pages below say "no MCP tool removes" in several places; correct them.

## What the product does now (check each point in the code: `backend/app/management/mcp_tools.py`)

- Fifteen change-set tools in all, each offered only to a caller with Work in change sets in the workspace. The four new:
  - `remove_record`: remove a record in one of the assistant's change sets. A record the change set added is taken out
    of the change set; a live record is recorded as removed in the change set. Inputs: `changeSetId`,
    `expectedChangeSetVersion`, `objectType`, `id`, `expectedVersion`, and optionally `cascade` and
    `deletionPreviewToken`. A record with children or relationships is refused (`OBJECT_HAS_DEPENDANTS`, with the
    impact) until the assistant reads `record_removal_impact` and calls again with `cascade: true` and that token; a token
    that no longer matches is refused `DELETION_PREVIEW_CHANGED`. Answers the removed ID and the change set's new version.
  - `record_removal_impact`: reads what removing a record would take with it (its children and relationships) and the
    `deletionPreviewToken`; removes nothing. Inputs: `changeSetId`, `objectType`, `id`.
  - `remove_relation`: remove a relationship in one of the assistant's change sets (one the change set added is taken
    out, a live one is recorded as removed). Inputs: `changeSetId`, `expectedChangeSetVersion`, `id`, `expectedVersion`
    (the relationship's own version; no relation-set claim). Moving a relationship is `remove_relation` on the live one
    and `add_relation` for the new one.
  - `clear_field`: clear one value of a record in the change set. Inputs: `changeSetId`, `expectedChangeSetVersion`,
    `id`, `attributeTypeKey`, `expectedVersion`. Answers the record's new version. `set_field` still refuses a null value.
- A removal is a change in the change set like any other: it reaches live data only when a person approves the change
  set. The removed rows carry the assistant origin and the audit entries `channel: mcp`.
- Only in the assistant's own change set and only while it is not submitted: a removal in a colleague's change set is
  `CHANGE_SET_NOT_FOUND`, in a submitted one `CHANGE_SET_SUBMITTED`.
- Still not offered: withdrawing a submission, discarding a change set, batches, restructuring the model, choosing a
  release, approving, publishing, and anything in live data directly.

## What to do

- `src/content/docs/integrate/assistants-and-agents.md`: the tool table gains the four tools (a row each, in the table's
  style; `set_field`'s row keeps "it does not clear a value" but points to `clear_field`); rewrite the paragraph that
  begins "No MCP tool removes a record or relationship…": the assistant may remove and clear inside its own unsubmitted
  change set (what each removal does, the impact read before a cascade, that a person still decides), and the list of
  what no tool does now omits removal. Keep every other sentence. Keep the order of the sequence paragraph, adding that
  an assistant may remove what it added by mistake.
- `src/content/docs/guide/integrate/connect-an-assistant.md`: the sentence "If an unwanted row needs removing, a person
  must do that: MCP offers no removal tool." becomes true again in its new form: the assistant can remove a row it
  prepared, in a change set it has not submitted; once submitted only a person edits it (which withdraws the submission).
- `src/content/docs/administer/agent-access.md`: the sentence that lists what it cannot do ("It cannot remove records or
  relationships, clear field values, …"): it may remove and clear in its own unsubmitted change set only; keep the
  rest of the list. Also the opening paragraph's "can read and prepare changes" stays true; add nothing there.
- `src/content/docs/integrate/changes-approvals-and-publication.md`: only if its sentence about what an external
  assistant can do needs it; "correct or remove unwanted changes" is the reviewer's step and stays.

No new picture: the page has no screen for this.

## Files you may edit
- `src/content/docs/integrate/assistants-and-agents.md`
- `src/content/docs/guide/integrate/connect-an-assistant.md`
- `src/content/docs/administer/agent-access.md`
- `src/content/docs/integrate/changes-approvals-and-publication.md`
