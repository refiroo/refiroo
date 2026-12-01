# AG5 guide, correction: what the removal tools answer

Read `guide/AGENTS.md`. Readers: integrators who connect an assistant over MCP. Write plain prose; no package or
decision numbers. The code wins over this text wherever they differ. The earlier wave (AG5-GUIDE) wrote the removal
tools into `integrate/assistants-and-agents.md`; a review found three statements to correct.

## What to correct (check each in `backend/app/management/mcp_tools.py`)

- The removal tools do not "answer as the routes do": `remove_record` and `remove_relation` answer the removed ID and
  the change set's new version (`removed`, `changeSetVersion`); `clear_field` answers the record's ID, the cleared
  attribute key, the record's new `version` and the change set's `changeSetVersion`. Check the table rows say exactly this.
- The `deletionPreviewToken` for `cascade: true` comes from `record_removal_impact` **or** from the
  `OBJECT_HAS_DEPENDANTS` refusal of `remove_record`; both show the impact. Say so in the paragraph about a record with
  children or relationships (the guide currently implies only the impact tool gives it).
- Over MCP, the impact and that refusal list the counts and at most 50 children and 50 relationships; `truncated: true`
  says a list was cut; the token covers everything the removal takes, not only what is listed. The routes answer in
  full. `record_removal_impact` checks the person's record-type grants like the route: a record type outside them is
  refused `FORBIDDEN`.
- Also fix `integrate/assistants-and-agents.md`'s table row for `record_removal_impact` if it says "children and
  relationships" without the cap.

Keep every other sentence.

## Files you may edit
- `src/content/docs/integrate/assistants-and-agents.md`
- `src/content/docs/guide/integrate/connect-an-assistant.md`
- `src/content/docs/administer/agent-access.md`
