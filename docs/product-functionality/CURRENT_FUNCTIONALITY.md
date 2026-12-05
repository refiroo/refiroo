# Current functionality catalogue

What the product does today, function by function, with the browser and the API kept apart so that
backend coverage is not mistaken for a complete user experience. Reviewed 2026-10-02 against Base 0.8
(released 2026-09-29) and the 0.9 packages delivered by then (Q1–Q4, C1, V1, B1, B2 and the
0.9.0-alpha.1 PostgreSQL work PG1–PG3b); each later package updated it on delivery, up to Base
0.11's completion (2026-10-22, its R's fixes included); brought up to date with 0.17.1 (released 2026-11-13) on 2026-11-14. Statuses use the
[status vocabulary](README.md#status-vocabulary). The overview is [PRODUCT.md](../PRODUCT.md).

## Summary

| ID | Function | Browser | API | Notes |
| --- | --- | --- | --- | --- |
| F01 | Model-defined applications | Validated | Available | Four collection lenses |
| F02 | Workspace discovery and administration | Validated | Available | Administration is a deployment setting |
| F03 | Find, filter, sort and page through records | Validated | Available | Any size (0.8 Track S) |
| F04 | Inspect a record and its context | Validated | Available | Every workspace and context |
| F05 | Maintain live records | Validated | Available | Live by default, change set optional |
| F06 | Maintain typed field values | Validated | Available | Inline editing |
| F07 | Maintain containment and hierarchy | Validated | Available | Tree lens; restructuring in a change set |
| F08 | Maintain relationships and mappings | Validated | Available | Mapping grid lens |
| F09 | Maintain translations and coverage | Validated | Available | Relation matrix lens |
| F10 | Preview and confirm dependent deletion | Validated | Available | |
| F11 | Inspect record history | Validated | Available | Changes from before 0.12 name nobody; one person's changes across workspaces since 0.12 Z6 |
| F12 | Prepare a change set | Validated | Available | From live data or a publication |
| F13 | Review, validate and publish a change set | Validated | Available | |
| F14 | Browse publications and withdraw one | Validated | Available | |
| F15 | Inspect and release application models | Validated | Available | Mutations are a deployment setting |
| F16 | Use stable, bounded APIs | Not applicable | Available | |
| F17 | Recover from concurrent changes | Validated | Available | |
| F18 | Accessible and responsive interface | Validated | Not applicable | Automated gates |
| F19 | Operate and recover the service | Operator messages | Available | Production hardening is 0.11 |
| F20 | Query and look up across the data | Not applicable | Available | 0.9 Q1–Q3 |
| F21 | Read by business date (`asOf`) | Fields only | Available | 0.9 Q4, C16 |
| F22 | Load data in bulk as jobs | Validated: imports previewed and loaded from a collection or Jobs; jobs listed and cancelled in Settings | Available | 0.9 B1–B2; import screen 0.9 J4 |
| F23 | Declare consumer APIs and read through them | The model editor's Consumer APIs tab (and the JSON workbench); each shown in Settings | Definitions; reading one business object; reading lists; looking up by code; reading a publication; an index and a typed document per API; following change events; subscribing to them | 0.9 C1–C6, C10, C11; Webhooks page U5 |
| F24 | Read the API reference | Available at `/docs/api`, each source linked from Settings; the page carries the application's header (logo to the app, Documentation \| API reference, the theme choice) | Not applicable | 0.9 V1, V2 |
| F25 | Follow changes in order | Not applicable | Available | 0.9 F1; retention and recovery 0.9 F2 |
| F26 | Sign in and manage one's sessions | Validated: sign-in page, account menu, Settings › Account; sign-in providers on Settings › People and access › Sign-in | Available; the organisation's OpenID Connect provider and its groups, linking a provider sign-in to an existing person, signing out of the provider too, a second factor for local accounts, passkeys | 0.12 I1, I2, I3, I4a, I4b, I4c |
| F27 | Control who can do what | Settings › People and access (People, Groups, Roles, Signing keys) and Settings › Connections › Clients, a workspace's Access; one's own roles on Settings › Account and in the account menu | Roles, groups and grants; consumer APIs granted to clients on a page; client secrets rotated with an overlap and told apart by their last four characters; every operation checked; writes narrowed to record types; jobs as their requester; the interface offers only what a person may do | 0.12 Z1, Z2, SP1, Z5, SP2 |
| F28 | Send mail | Settings › This instance › Mail | The organisation's mail server (SMTP, or Microsoft 365 through Microsoft Graph, signing in with a client secret, a certificate or a managed identity) saved with its secret sealed; a test message that names what failed; messages sent in the background and retried for 24 hours, with the failed ones listed and their reason; nothing is sent without it | 0.12 M1, 0.13 MS |
| F28a | Brand the mail refiroo sends | Settings › This instance › E-mail template (Operator) | One template for the instance: Markdown with placeholders (the message's own text, the product's name, the instance's address, the person's name, the logo) and an uploaded logo, around every mail refiroo sends, with a text version; a preview with sample values, a test to your own address and a reset to the default; until one is saved refiroo's own layout is used | e-mail template |
| F29 | Use AI proposals | Settings › This instance › AI; suggestions in the screens; the assistant in Import and on a workspace's ⋯ menu (Change this model…); explanations of a model change and of a period | AI tasks, the provider's calls and the explanation reads, each within what the caller may do | 0.16 |
| F30 | Reach refiroo from an assistant | Settings › Connections › Agent access; an assistant, at `/mcp` | An assistant signs in or uses an agent client, reads, prepares changes in change sets of its own and submits them, works within what its person or client may do, and never approves or publishes |

"Validated" means a composed real-browser runner covers the journey against a real backend
(`frontend/e2e/`). The acceptance runs are recorded in the release plans.

## F01 — Model-defined applications

**User outcome:** A team offers different reference-data applications without building a backend and
frontend for each.

Users move between model-defined applications and their collections in one application browser.
Navigation, record types, fields, relationships, collection views and detail layouts are read from the
installed model; the runtime does not recognise the example applications' names. A collection offers
the views declared over its record type as lenses: table, mapping grid, relation matrix, relationships table and tree. A
record's detail page is composed of configured panels (fields, children, relationships, tables,
hierarchy, history), with a sensible default when the model declares none.

An application with many collections can arrange them in labelled groups. The sidebar shows the
collections in no group first, then each group as a section that folds and unfolds; the model says
whether a group starts folded, and each reader's own choice is remembered in their browser. A folded
group holding the open collection is marked. A group's name opens its page, which lists its
collections with a search by name; each opens in the data the reader is looking at (live, a change
set or a publication). Any view (a table, a tree, a mapping grid, a relationships table or a relation
matrix) can be placed in a group as an entry of its own, named after the view and opening it, while its
source collection's entry stays and the view stays among that collection's view tabs (0.17 NG1); the
group page's search finds collections and views by name. A collection can open on a view
the model names for it instead of the application's default. The model editor opens a group as a panel
with its entries, adds several at once, orders and moves them.

When an application has more than ten collections and matrices, the sidebar offers **Find a list**
above them: typing narrows the entries, across every group and those in no group, to the names that
contain the words, with the match in bold and a count of how many of the lists match. A group with a
match opens and shows only its matches, a group without one is hidden, **Enter** opens the first
match and **Esc** clears the box, which returns each group to the reader's own fold. **Find a record**
below it is unchanged.

A table whose view names a yes/no attribute as its availability field marks the records where it is
No: they keep their place, their name quieter with an **Inactive** pill, and **Hide inactive (N)**
beside the filters hides them with an ordinary filter that is kept in the address. The model editor
sets the field under **Inactive records…** in a table's settings.

A relation matrix has **Hide empty columns** beside Filter, off by default and remembered per view in this
browser: it leaves out the columns that have no related record in any row the search and scope leave (not
just the rows on screen), says "N empty columns hidden · Show all", and has no effect while columns are
chosen in Filter.

Limits: dedicated form and dashboard views do not exist; structured model design is 0.10; groups
have one level and their page shows no record counts.

Evidence: [application shell](../../frontend/src/app/AppShell.tsx),
[sidebar](../../frontend/src/features/objects/Explorer.tsx),
[group page](../../frontend/src/features/objects/NavigationGroupPage.tsx),
[view registry](../../frontend/src/features/objects/views/registry.ts),
[model language](../APPLICATION_MODEL.md).

## F02 — Workspace discovery and administration

**User outcome:** A person knows which dataset they are working in and cannot land in an invented or
misspelled workspace.

Users select a workspace by label or search; its key stays in the page address, and one workspace is
the default. The selector offers active workspaces; a retired workspace is opened from Settings ›
Workspaces, stays readable and is visibly read only. With a single workspace the selector is a label.

Settings › **Workspaces** lists every workspace beside the selected one, which can be created,
renamed, retired, reactivated, deleted and made the default, each protected against concurrent
changes; each workspace has its own address. Confirmations appear as toasts. A workspace that was ever published can
only be retired; **Delete…** is for correcting a mistyped key on an empty workspace. Workspace
administration is a deployment setting (on by default until sign-in exists, not a permission); when it
is off the screen is read only and names the setting.

A new workspace can be made from a workbook: **New workspace from a workbook** (on Home by the workspaces heading,
in Settings › Workspaces and on a workspace's page, for an administrator who may also author and install models and
import) opens a side sheet. The person drops the workbook and names the workspace (the file's name is suggested);
refiroo reads the workbook, proposes its lists and checks every row, and says what it found: each list with its rows,
which rows load and which do not, and why. **Create workspace** then makes the workspace on a model of its own and
loads the workbook into its live data, and lands on the new workspace's page, which shows the load's progress and the
rows that did not load. **Adjust** opens the model editor on the proposed model first; **More ways to start** leads to a
workspace on an installed model.

Each workspace names the model and release it runs, in the selector and in Settings › Workspaces,
and a new workspace starts on the default workspace's model or on another installed release chosen
when it is created.
A workspace's ⋯ menu, beside the selector, holds Import, Export and Edit model, each where the person may use it;
Edit model is also a button on the workspace's page in Settings › Workspaces. It opens the model editor on that
workspace's draft, which later visits reopen. **Apply to this workspace** lists what changes in the model, whether
the records stay as they are, the change sets left behind and the workspaces not changed, then applies it and
returns to the workspace. When records must move it opens the migration preview first, and nothing changes until
that is confirmed. Export from the menu exports what the page shows.

In the model editor a change that stored records depend on is applied like any other and marked **Needs a
migration** in the history, with the records, values and relationships that hold the element: moving a type to
another application or under another parent, changing a key, merging or splitting a type, turning an attribute into
a list, tightening a rule, removing a type. The install dialog and Apply to this workspace then state the migration
the draft implies (which type becomes which, where the records go, the records a split or a list creates, each key
change with the consumer APIs that name the old key, and the figures for the workspace), and **Install … and
preview the migration…** opens the migration page filled in from the draft, every row marked Proposed and changeable
in place; nothing changes until it is confirmed. A record whose type stands at the top after a move becomes a
top-level record.

Settings › Model opens on a list of models; a model's page has the tabs Overview, Releases, Drafts and Structure (a release's applications, object types, attributes and relations, read only); an opened release or draft has a way back to the tab it came from. Settings › Workspaces opens on a list of workspaces (active ones first, then retired, with search); a workspace's page has tabs: Overview (its facts and its applications, each opening in the workspace), Access,
Approval and Activity (its changes, newest first, by day); a person sees the tabs they may use.

**A workspace's page and one location line.** A workspace has a page of its own (a card on Home opens it): a
search over the names of every record in the workspace whatever its list or application, with the results grouped by
type and where each stands (the arrow keys move through them, Enter opens the record), the applications, the person's
change sets that wait there, the five latest changes there, **Edit model** and a ⋯ menu to Rename, Access, Approval,
Copy or move and Retire, each only for a person who may use it. The same search is in the top bar on every page of
the workspace. A person's **shelf** on the workspace's page holds the lists and other views (a matrix, a tree) they
bring there from any application, as tiles with the number of records, in their own order: dragged there from an
application, by **Add a list**, or by the pin on a list's own page; it is kept in the browser. Applications that do
not fit the bar are under **More**, and inside Settings the bar offers **← Back
to the workspace** (the one the person came from) instead of its application tabs. The coloured strip under the bar
says which data the page reads (Live, a change set, a publication) once: it no longer repeats the workspace and the
application, and a change set's strip is one row (its name, how many changes it holds and its state, with who made it,
when, its version and model under **Details**). A record has one line above its title, "← the list it was opened
from" and the records above it; its ID and version are under **Details**, which once opened stays open on the next record until it is closed again
(kept per browser), and **Copy ID** is in its ⋯ menu. A list's
page is titled by the sidebar entry it was opened from, its other views being tabs under the title. **Browse
records** in the sidebar is folded until opened (and stays as it was left); a change set opened from the change set
list shows its changes first, with **See the data with these changes**. **Settings** opens on an index of its pages
by task (You, Workspaces and models, People and access, Connections, This instance), the same groups as its menu;
an opened item inside it shows one line of where it is, and its own name is the page title. Lists that do not fit
their width fold the columns that do not fit behind **Columns · n of m**, and never cut a name.

**Help and one header.** **?** in the top bar, left of the bell, opens the documentation in a new tab. The guide and the API reference carry the same bar (logo to the application, Documentation | API reference with the current one underlined, search in the guide) and the same theme choice (System, Light, Dark): picking it in one changes the others, open tabs included.

**Home.** Signing in, the bare address and the product name in the top bar open the home page: a
greeting with the person's roles and one sentence on what is open; **Continue where you left off**,
back to the last list, record or review they opened in this browser; the workspaces they may browse
as large cards, the default first, each with a coloured tile, its model and version, their role
there and its applications (a workspace's name opens its own page, an application its default view);
under each card, buttons with the number of their own open change sets and, for someone who
publishes there, every open change set; and their open change sets across workspaces with how much
each changes, each opening its review. Someone who may browse no workspace reads there that there is
none yet, under the instance's name. An address naming a workspace, application or record opens it
directly. The same reads are in the API (`GET /me/workspaces`, `GET /me/change-sets`).

Evidence: [home page](../../frontend/src/features/home/HomePage.tsx),
[HM1 runner](../../frontend/e2e/hm1-home.mjs),
[workspace selector](../../frontend/src/features/workspaces/WorkspaceSelector.tsx),
[workspace administration](../../frontend/src/features/workspaces/WorkspaceAdmin.tsx),
[W4 runner](../../frontend/e2e/w4-workspace-admin.mjs),
[workspace catalogue](../../backend/app/engine/workspaces/catalogue.py),
[ADR-019](../DECISIONS.md#adr-019--persist-and-retire-globally-scoped-workspaces).

## F03 — Find, filter, sort and page through records

**User outcome:** A steward finds a value in a large workspace without downloading everything.

Collections offer free-text search over names and searchable fields, typed filter facets declared by
the view, and one sort at a time from a column header or the Sort menu. Lists of any size scroll
continuously in both directions, show their total and jump to a page, a value, the start or the end.
Search, filters, sort and position live in the page address, so a link or a reload returns to the same
place. The same works in live data, in a change set and in a publication.

A collection's table page fits the window: the window itself does not scroll, the rows do, and the
table's header and its footer (the range, Go to, the page, start and end) stay in view, the card
reaching the window's bottom however few records it holds, beside the rail, which scrolls on its own
(0.12 LS1). Once the columns are laid out, each row keeps to one line; a value the column cuts ends
in an ellipsis and shows whole on hover, focus or a long press.

Filters cover text equality, contains and starts-with, numeric and date comparisons, booleans, null
checks and the difference between a missing optional field and a stored null. Each active filter is
a pill beside the search, opening its editor or removed with ×; ＋ Filter lists the view's fields by
group and opens one editor per field: the common conditions to choose from and the rest under More,
a yes/no applied as it is chosen, a relationship as is any of, has none or has any with the records
ticked in a list. On a phone the editor is a sheet whose button says how many records it will show.
Where the view offers a relationship, the filter keeps the records related to any of chosen records,
to none, or to any; its pill names the chosen records, also after a reload. The selection's "all
matching", every bulk change and Export read the same filtered records.

A collection or a record's table may show, where the model declares it, a column of each row's
related records of one relationship as chips in their type's colour, on one line: as many as the
column's width holds, then "+N more" for the rest, and no "+N more" when they all fit; resizing the
column shows more or fewer at once. It shows the relationships of the data being viewed (live, a change set or a
publication). Where a row can hold only one such record, the column sorts by its name, rows without
one last; a column that can hold several does not sort, and none filters. A column hidden in the
table's display settings is not read. A column may also show a field of the related records, or of a
record above them, instead of their names: a translation by its language's code, for example ("ar
cs en +4 more"); such a column does not sort. Through the API, any list of a type can carry the same
related records (`expand`), with such a field, for any relationship the type has.

Where a collection's data can be written and the deployment lets jobs be created, records can be
selected in its table: by checkbox, a Shift range, the rows shown, or every record the search and
filters match (Cmd+A), with single records left out. The bar above the table says what is selected
and offers Change values, Change relationships and Delete.
A selection larger than one bulk change may hold is refused with the count, the limit and what to
do.

**Change values…** changes the selected records together: each field (not read-only or hidden ones)
is kept, set to a value or cleared (never a required one), several in one change, and the change
either changes the records that can change or nothing unless every one can. Nothing is written
before a preview says how many records will change, how many already hold what is asked and which
will be refused and why, each refused record openable; Apply then decides every record again and
shows the result. Records changed by someone else since they were shown are refused rather than
overwritten. The selection stays after a change, so a second change follows the first, and Preview
again repeats a change for what it did not change. Leaving the dialog before applying cancels the
preview, whether by Back, closing it or clicking outside; View job keeps it waiting, to be applied
or cancelled on its job page.

**Delete…** deletes the selected records, each with the records inside it and the records it owns;
its relationships to other records are removed and those records stay. Before anything is deleted
the preview says how many selected records go, how many records go with them by type, how many
relationships are removed and how many of those reach records that stay, and which selected records
go with another selected one. The button names the whole ("Delete 352 records"). Deleting removes
exactly what the preview showed for each record: one changed meanwhile (a child added, a record
edited) is refused and named, the rest are deleted, and Preview again shows it as it is now. The
deleted records leave the selection.

**Change relationships…** changes the selected records' relationships of one kind: any the model
allows the type, in either direction, except a parent and a record's owner. What it offers follows
how many each side may hold: add and remove records together, replace them with the records chosen,
set the one record each selected record holds, or clear them; a required relationship is never
removed or cleared. The relationship is chosen from pills and what to do from a segmented choice;
the other records are ticked in a searchable list. Remove lists only the records the selection
holds, each with how many selected records hold it; Add marks those already held. The dialog says
how many changes the selection makes and explains, before sending, a change larger than the
deployment allows. The preview counts the relationships added, removed and already
as asked and names each refused record; Apply refuses a record whose relationships of that kind
changed since the preview and applies the rest. Relationship values are not changed here; a
record's relationships page changes them. Where the list shows the relationship as a column, the
rows show the change once applied.

Where the model limits which records a relationship may choose (a binding's `candidates`: by the
records' names or attributes, or an ancestor's), every place that offers records for it offers only
those and says so: the relation form, a new record's required relationship, Change relationships,
the relationship filter, the relationship view and the matrix. A record that does not meet its own
end of the relationship is not offered it, and its panel says why. A new relationship outside the
criteria is refused through the API, alone, in a batch or in an import; one made before stays when
the data changes so it no longer meets them, and can be removed as any other. The same holds when
the model administrator changes the criteria: relationships already held are not checked again, and
nothing lists the ones the new criteria would refuse. To find them, run a copy of the workspace as a
dry run without confirming it: it checks every relationship against the current criteria and lists
each one it would refuse, with its reason (`RELATION_CANDIDATE_REFUSED`).

Limits: one sort at a time in the browser; queries across relationships are API-only (F20). Pages are
always bounded.

Evidence: [collection view](../../frontend/src/features/objects/CollectionView.tsx),
[S7 volume runner](../../frontend/e2e/s7-volume-acceptance.mjs),
[ADR-030](../DECISIONS.md#adr-030--cursor-and-position-paging-with-continuous-scrolling).

## F04 — Inspect a record and its context

**User outcome:** A user understands a record without piecing it together from raw tables.

From a collection, the tree or a search, a record opens with its path, fields, children, relationships
in both directions, related tables and history. Returning keeps the list's search, filters, sort and
position. Failed reads offer retry and back. This works in every workspace and in change set and
publication contexts.

Evidence: [object detail](../../frontend/src/features/objects/ObjectDetail.tsx),
[panel registry](../../frontend/src/features/objects/panels/registry.tsx),
[WP9 navigation runner](../../frontend/e2e/wp9-navigation.mjs).

## F05 — Maintain live records

**User outcome:** A data owner adds or corrects an everyday value without a change set or a release.

Records are created, edited and deleted directly in an active workspace. A save is immediately
visible, advances the record version and is recorded in history; it creates no change set or
publication. A new record can carry its fields, parent and required relationships in one request.
The same actions can instead target a selected change set (F12).

Evidence: [object form](../../frontend/src/features/objects/ObjectFormDialog.tsx),
[WP9 authoring runner](../../frontend/e2e/wp9-authoring.mjs),
[object routes](../../backend/app/management/routers/objects.py),
[write rules](../../backend/app/engine/records/rules.py),
[ADR-026](../DECISIONS.md#adr-026--active-workspaces-are-live-writable-for-data-drafts-are-the-design-path).

## F06 — Maintain typed field values

**User outcome:** A value stays a number, boolean, date or other declared type instead of unreliable
text.

Fields are text, long text, integer, decimal, boolean, date, date-time or JSON. The engine enforces
required fields, defaults, read-only bindings, numeric ranges, "at least one of" rules and uniqueness
(also within an ancestor). In the browser a field is edited in place with an editor for its type, and a
missing optional value is kept distinct from a stored false, zero, empty or null value. Clicking a value
(or Enter on it) opens its editor, clicking an empty field adds a value, and an optional value is
removed by its trash icon without a question (a toast says "removed" and offers Undo); the value becomes its input where
it stands, and leaving the field saves it as Enter does (in a text of several lines Enter is a new line and Ctrl or
Cmd with Enter saves; a choice or a tick saves as it is made), Escape puts the old value back, an input left as it was
saves nothing, and the saved value offers Undo. A refusal (a rule of the model, a record changed elsewhere, a change
set conflict) keeps the field open with the reason under it and the input kept, with **Cancel** and **Save again**.
A required field left empty is refused under the field. Selecting a value's text to copy it does not open the editor. The record's header
edits its title (usually the name) and subtitle the same way, on the full page and beside a tree,
and offers Add for an empty subtitle; **Edit record**, the form with every field, is in the record's
⋯ menu. A list of records (a collection, or a record's table) edits in its cells too: the cell
under the pointer shows a pencil, and a trash where an optional value or a single relationship is
set, beside its value (always on a touch screen); the pencil opens the value's editor in the cell,
the relationship picker where a record holds one of the kind (only the records the model allows),
or a dialog of ticked records where it holds several, saved together. A click elsewhere in the row,
the value included, still opens the record; a toast says whether the save went to Live or the open
change set. Ancestor columns, containment and owned relationships, read-only and computed fields
and publications show no icons; the keyboard's way is the row's ⋯ menu. The header shows its ID, the `id` every API returns, with a button that copies it. In a
record's relationship tables each row's actions are icons, each with a tooltip: change to another
record, edit the relationship's values, delete; a row that is managed through the parent or
required shows a lock saying so.

Evidence: [inline editor](../../frontend/src/features/objects/panels/InlineAttributeEditor.tsx),
[attribute panel](../../frontend/src/features/objects/panels/AttributesPanel.tsx),
[attribute values](../../backend/app/engine/records/attributes.py).

## F07 — Maintain containment and hierarchy

**User outcome:** A steward places a record under the right parent while the hierarchy keeps its
meaning and integrity.

Creating or moving a contained record updates its parent and its typed parent relationship together.
A wrong parent type, a cycle or a separate edit of the engine-managed parent relationship is refused.

The sidebar tree reads any hierarchy by parent at any size and depth, by keyboard or pointer, and its
search lists matching records of every type with their path. It scrolls as one list with the page
or the sidebar, its type groups start folded and open like records (expanding a record or group
also opens its only child, one level at a time; a single top-level group shows open), and the
sidebar keeps its place within an application and workspace while nothing that loads moves it. A
long group reads more as
its end comes into view (with **Show earlier records** above a group opened partway down). Several
records can be selected (Cmd or Ctrl to add or remove one, Shift for a range, Ctrl+Space and
Shift+arrows by keyboard, Escape to clear) without changing the page, and dragged together onto a
new parent, in the sidebar as in a tree view, or moved with **Move to…** (right click or Shift+F10);
one confirmation moves them all or none. A model-declared tree view adds editing:
from a node's menu, add a child of any type the node may contain, rename, set availability and move
through a searchable list of valid parents, or drag and drop, including to the top level. Invalid
destinations are listed disabled with the reason. A move is live, or staged in a selected change set;
a publication's tree is read only.

In a change set the tree also restructures (ADR-034): **Move to…** and a drag offer places where the
record's type cannot stand but another can (**Becomes <type>**), and the menu adds **Change type…**,
**Insert level above…**, **Remove this level…** and **Change type of all <type> in here…**, each only
where the model allows it. A preview shows every record's new type, values and origin, what has no
place (kept in history) and the values still needed. Records keep their IDs and history; live data
changes type only when the change set is published.

On a touch screen a record is dragged by holding it still for half a second until it lifts; moving
the finger first scrolls, and a short tap opens the record. Once lifted, the finger drags instead of
scrolling, the list scrolls when the finger rests near its top or bottom edge, and the preview sits
above the finger. Let go where it was lifted, the record opens nothing; in the sidebar its menu
(**Move to…**) opens. Touch drags work in the sidebar as in a tree view, never in a publication.

Evidence: [tree lens](../../frontend/src/features/objects/TreeView.tsx),
[record tree](../../frontend/src/features/objects/RecordTree.tsx),
[B4 runner](../../frontend/e2e/b4-hierarchy-acceptance.mjs),
[C5 runner](../../frontend/e2e/c5-restructuring-acceptance.mjs),
[restructuring](../../backend/app/engine/operations/restructuring.py),
[ADR-006](../DECISIONS.md#adr-006--maintain-containment-and-typed-parent-relations),
[ADR-034](../DECISIONS.md#adr-034--a-records-type-can-change-derived-mapping-preview-and-apply-history-as-the-way-back).

## F08 — Maintain relationships and mappings

**User outcome:** A user connects records by business-meaningful relationships, and a mapping steward
resolves system values to their shared meaning.

Relationships are listed in both directions, created, edited (their own fields) and removed, with the
record types, direction, cardinality, requiredness and field types validated. Where a record may hold
only one relationship of a kind (a `many-to-one` binding from its side, `one-to-many` to it), its
panel offers **Set** while it holds none and **Change** and **Delete** on the one it holds, never an
Add that would be refused; Change replaces it in one write and is refused if the relationship
changed after the list was read. Parent relationships are
shown but changed only by moving the record (F07). Related records are found by server-side search.
A record opened beside a tree lens lists them under **Connected**, one row per relationship panel the
record's detail declares, as chips in their types' colours that open the record; they are managed in
the panels' tables on the record's full page, one click away.

A mapping grid shows each source value as mapped, unmapped or ambiguous across the whole list, with
counts, target previews (chips in the target type's colour) and a state filter. It is drawn with the table every record list uses: the source's name and the target chips open the record, columns resize and keep their widths per view, a cut-off value shows whole when pointed at, and a column may show the name of the record above the source (a system value's system). Choosing, replacing or clearing a target is one atomic
action that keeps the existing relationship's identity and fields; a concurrent change is reported with
the current mapping instead of overwritten. This works live and in a change set; publishing refuses a
change set whose mappings diverged from live data.

Evidence: [mapping grid](../../frontend/src/features/objects/MappingGridView.tsx),
[relations panel](../../frontend/src/features/objects/panels/RelationsPanel.tsx),
[SC-07 runner](../../frontend/e2e/sc07-mapping-acceptance.mjs),
[mapping replacement](../../backend/app/engine/operations/mapping_replacement.py),
[ADR-022](../DECISIONS.md#adr-022--version-complete-relation-sets-for-atomic-mapping).

## F09 — Maintain translations and coverage

**User outcome:** A localisation steward stores translations without creating invalid or duplicate
ones, and sees where translations are missing.

Translations are ordinary records and relationships: a translation is created with its group, target
and content in one valid operation, and a second active translation for the same target and language
is refused.

A table, a tree, a mapping grid or a relation matrix can be added to any application in the model editor
(**Add a view…**, in the application's Views section), and a tree or a mapping grid is changed afterwards.
The types a matrix needs it needs are listed in that application, and their records stay in the application
they stand in, so the matrix shows them all; a table in a second application lists only records stored
there. A cell shows the first of the view's cell fields holding text or a number, or the record's name
when none does. A relation matrix shows records against the values of an ancestor type, for example values by
language, each cell current, missing, inactive or held only in history, with its record as a chip in
the record type's colour. It filters to gaps across the
whole list. From a cell the steward creates, corrects or restores a translation, live or in a change
set, and the same view links and unlinks system values. A cell opens as a table, a row per record: the
record's columns, then the relationship's values under "Attributes of the relationship"; every value is
edited where it stands, and Unlink asks in the row. A table with many columns scrolls sideways inside
its dialog, which widens to fit.

### Attributes of the relationship in views

A relationship can carry values of its own (a weight, a flag, a note) that its type declares. A
relation matrix cell shows them for each linked record as columns of its table under "Attributes of the
relationship", offers them when a record is linked or created in the cell, and edits each value in place
against the relationship's version, as the relationships table does. A record's Relationships panel shows them as columns after
the related record's, which the Display menu can hide.

A relationships table lists one declared relationship type's relationships as rows: both records'
columns and the relationship's values, filters, sorting on the column headers, rows headed by their
`from` or `to` record with a count, and scrolling over any number of rows. A value is edited in its
cell and saved as it is left; ticked rows get one value set in one request that either changes every
row or none, naming the rows that refused. Nothing to edit is offered where the data cannot be changed
(a publication, a read-only view, no permission). A model editor adds one from an application's
Views section. A relationships table can instead be a grid: each record once, with a column group for each
related record and the relationship's values under it. The person looking chooses which related records and
which values are shown (the choice stays in the address), filters the records and the values, and sees which
pairs are not linked, linking them with one click. Ticked records, or every record the filters select, get
one value set at the shown related records in one step, which first says how many relationships change, already
hold it and are not linked, and either changes all of them or none; in a change set the changes are proposed.

Evidence: [relation matrix](../../frontend/src/features/objects/RelationMatrixView.tsx),
[A5 runner](../../frontend/e2e/a5-matrix-acceptance.mjs),
[ADR-014](../DECISIONS.md#adr-014--create-required-translation-targets-atomically),
[ADR-033](../DECISIONS.md#adr-033--store-relation-matrix-cell-states-as-a-derived-rebuildable-index).

## F10 — Preview and confirm dependent deletion

**User outcome:** A person sees what else will be removed before confirming a destructive change.

Deleting first returns an impact preview without changing data: contained children, owned dependants
and affected relationships. Removing owned dependants needs explicit confirmation; independent
records are unlinked, not deleted. The delete dialog reads the preview when it opens
(`GET /objects/{objectTypeKey}/{objectId}/deletion-impact`, live or in a change set), shows what is lost with one
danger button and deletes under a token that confirms exactly that impact; if the impact changed meanwhile it
shows the fresh impact once and asks again, and if it cannot be read it says so and offers Retry. A live deletion is immediate and recorded; in a change set it is a
staged removal. Publications and history are never erased.

Evidence: [delete dialog](../../frontend/src/features/objects/ObjectDeleteDialog.tsx),
[deletion](../../backend/app/engine/records/deletion.py),
[ADR-012](../DECISIONS.md#adr-012--preview-destructive-graph-cascades-and-derive-ownership-from-relation-bindings).

## F11 — Inspect record history

**User outcome:** A user sees how a record and its relationships changed over time.

The record page has an independently paged history, newest first, under a heading for each day,
one line per change (what, who, when); a line opens to show each value with the one before, or that
the one before was not recorded (after a publish or a type change, which keep only what changed). It
is filtered by kind (values, relationships, moves) and by who made the changes, and shows the 10
newest, then 20 more at a time, with Show fewer (0.12 RH1); a failed page can be retried. A
relationship's line names the record at its other end. Entries made by a bulk job name the job as their
cause, and changes a publish applied to live data name the publication. Each entry names who made
it: a person or a system (marked "client") by the name they have now, even once deactivated; "the
engine" for its own changes. A job's changes name the person or system that asked for it, and a
publish's those of the person who published. The change feed names the same. History is bounded and
does not expose whole model documents. A change set names who created it and a change inside it who
made it; a publication who published it and who withdrew it; a job who asked for it, on its page and
in the jobs list; and each step in the model editor's history who applied it.

Everything one person or system changed can be read in one place: a name in a record's history
opens their **Changes** page, as does "See changes" on a person's page in Settings › People and access (for
an administrator who also reads data) and "See all your changes" under **Your recent changes** on
Home, which shows one's five latest. The page lists their changes across workspaces, newest first and
grouped by day: records and relationships, live or in a change set, change sets, publications and
model drafts and releases, each naming its workspace, its change set and what it changed by its
name now, with its type from that workspace's own model. It narrows by workspace, kind and period
(24 hours, 7 or 30 days), and each title opens what it changed while it exists. A reader sees only
the changes in workspaces they may browse, and model administration with Model authoring. The API
reads the same list for anyone or everyone (`GET /changes`).

Limits: changes recorded before 0.12 name nobody and read "Before sign-in". Consumer events name no
one; the management feed does. The move editor shows no history list; its operations name their
author through the API. The Changes page shows no values (a record's history does), cannot be
exported, and leaves out model-to-model mapping operations; changes from before 0.9's feed name no
workspace and show only to someone who reads every workspace.

Evidence: [history panel](../../frontend/src/features/objects/panels/HistoryPanel.tsx),
[audit](../../backend/app/engine/records/audit.py),
[changes page](../../frontend/src/features/changes/ChangesPage.tsx),
[the read](../../backend/app/engine/reads/changes.py),
[Z6 runner](../../frontend/e2e/z6-changes.mjs).

## F12 — Prepare a change set

**User outcome:** A team prepares a coordinated change without disturbing live data.

A change set starts from current live data (including edits since the last publication) or from a
selected publication, and is named, listed, opened and discarded. Records are edited in it through the
same screens and API as live data. Starting from an earlier publication is not a rollback: only what
the change set changes is applied when it is published. While one is open, an amber strip at the top
of the page names it and carries its actions; changing its model version and discarding it are in
its **More change set actions** menu.

A change set can be prepared against another installed model version than the one live data uses,
and moved between compatible versions (ADR-028); it can be published only once its version is the
active one.

Evidence: [change sets](../../frontend/src/features/workspaces/ChangeSets.tsx),
[WP9 change set runner](../../frontend/e2e/wp9-change-sets.mjs),
[SC-15 runner](../../frontend/e2e/sc15-model-version-acceptance.mjs),
[change set lifecycle](../../backend/app/engine/change_sets/lifecycle.py),
[ADR-028](../DECISIONS.md#adr-028--one-draft-may-prepare-the-next-model-version-while-live-keeps-the-current-one).

## F13 — Review, validate and publish a change set

**User outcome:** A coordinated change is checked as a whole and becomes live in full or not at all.

**Review changes** lists every record and relationship the change set adds, changes or removes, with
type, location and the fields that differ; a row opens to a before/after table, and a moved record
names both parents. Validation checks the complete result without publishing. Publishing applies the
change set's changes over current live data, keeps unrelated live edits, detects conflicts on every
record and mapping it touched, validates the merged result and creates one publication. Any conflict
or failure publishes nothing and keeps both the change set and live data, with the conflicts listed.

Evidence: [review screen](../../frontend/src/features/workspaces/ChangeSetReview.tsx),
[P2 runner](../../frontend/e2e/p2-change-review.mjs),
[publishing](../../backend/app/engine/change_sets/publish.py).

## F14 — Browse publications and withdraw one

**User outcome:** A user inspects what a publication contained and stops designating it as current
without losing history.

Publications are listed newest first; each is a read-only snapshot that can be browsed like live data.
"Created from" and "superseded by" are kept apart, so starting from older history stays truthful.
Withdrawing the current publication removes only the designation; live data and earlier publications
stay. This is different from retiring a workspace. Each publication opens from its row, and the row's
menu starts a change set from it or withdraws it; an open publication is shown under a violet strip.

Evidence: [publications](../../frontend/src/features/workspaces/Publications.tsx),
[WP9 publications runner](../../frontend/e2e/wp9-publications.mjs).

## F15 — Inspect and release application models

**User outcome:** A model administrator evolves what applications mean without editing the active
definition in place.

Settings › **Model** lists installed releases and drafts beside the selected one (the active release
when none is chosen), each at its own address, with summaries, technical details, comparisons
between releases and JSON export. With model administration enabled (a
deployment setting), an administrator edits a JSON draft with conflict protection,
validates and compiles it, installs an immutable release and activates a compatible one. Installing
never activates. Activation is refused when existing data would not fit, and also when a consumer API
contract changes incompatibly without a new contract version (F23). Releases on unsupported older
schemas stay inspectable and exportable.

A release that should no longer be used is **retired** from its page: it is no longer offered when a new
workspace, a change set or an activation chooses a model, and the workspaces already running it keep
working; it can be brought back. A model whose releases are all retired and that no workspace runs is
listed under Retired. A release nothing was made under (never run, no records, change sets or
publications) can be **deleted**. Every model picker offers only releases that can be chosen: active and
of a schema this version reads. A new workspace's picker shows the newest release of each model, older
versions on request; a change set's picker shows every version, and its workspace's own release even when
that one is retired. An operator clears many at once with `model_release_prune`.

Each workspace runs a model release of its own, and different workspaces may run different models.
Through the API a workspace is created on a chosen installed release (or on the default workspace's),
and a release is activated into one workspace: only that workspace's data is checked, only its
subscriptions are suspended, and the other workspaces keep their models. The activation names the
workspace's change sets left on its previous release, which cannot be published. Every read and
write runs under its workspace's model; a write is refused, nothing saved, when its workspace was
moved to another release meanwhile. A workspace whose release this version cannot read is unavailable
on its own while the others are served. Through the API, an import profile belongs to one model: it
is read and used in the workspaces running that model, and refused in a workspace running another;
a draft is compared with its own model and shows, for each workspace running that model, what
activating it there would need; a model built from a workbook can be installed and given a new
workspace of its own. The consumer API index and each API's OpenAPI document describe the workspace
asked for. One lookup of records by name, ID, type or parent can read several workspaces at once,
each record under its own workspace's model and naming its workspace and release; naming a type or
application one of those models lacks is refused, naming the workspaces that lack it. Records of a
workspace running another model cannot be loaded as counterparts: each such row is refused and the
rest of the file loads.

In the browser, each workspace shows its own model: switching workspace changes the applications,
the navigation and the pages to that workspace's model, and a toast says when the model or its
release differs. The workspace selector names each workspace's model and release and marks the ones
running another model or another release. An address naming an application, collection or kind of
record the workspace's model lacks opens a page saying so, with the workspaces whose model has it,
instead of another page; so do an unknown workspace and one whose release cannot be loaded. Settings ›
**Model** is laid out as Settings › Workspaces: a list of the models (the default workspace's first,
then the others in use, then the rest, and the drafts of models not installed yet) beside the
selected model's card, which shows where it runs, its newest release, its releases newest first with
the workspaces running each, and the drafts started from its releases with how far behind each is.
A workspace's model is changed with **Change model…** from the model's card or a release's page:
the dialog lists the installed releases grouped by model, the workspace's own first, checks that
workspace's data alone, lists its open change sets that would stay on its previous release and the
workspaces it leaves unchanged, and offers no change when the data does not fit. A page opened
before such a change cannot save under the release it was built on: its save is refused in place,
nothing is saved, and a toast names the workspace's new release with **Reload**. The top bar shows
the default workspace's model's product name on every page. A job's page names its types under its own workspace's model. The model editor previews
records of a workspace running the draft's model, and **Install and activate** puts the release into
an existing workspace or a new one created on it. The lookup over several workspaces has no screen.

Through the API, a workspace's data is migrated to a release it does not fit, of its own model or
another: a preview, which changes nothing, lists every value converted to its new type, every record
whose type changes, everything removed (records of a type the release lacks with what they contain,
values with no place or that do not convert, relationships with no place) and every record the
release would refuse. A type the release renamed can be mapped to its new key so its records keep
their IDs. A preview with refusals cannot be confirmed until the data is fixed; one that removes
anything is confirmed only by accepting the loss. The confirmation is refused when the workspace
changed after the preview; once confirmed, the data and the workspace's release switch together,
each change in the records' history and the workspace's feed, and the other workspaces are not
touched. A migration is also refused when it would change what a consumer API's consumers read
without a new contract version, as activation is.

In the browser, **Change model…** offers **Preview the migration…** when the workspace's data does
not fit the chosen release (where model administration and background jobs run). The migration's page
in Settings › Model says nothing has changed yet, lists what the release no longer has with a choice
for each missing type and field (what it became, or not kept; each choice previews again), counts
the items converted, changed in type, removed and to be fixed, and lists each kind's items page by
page. The removal is accepted with a checkbox and the migration confirmed with **Migrate**; items to
be fixed block it; a workspace changed after the preview asks to preview again; the page says when
the workspace runs the new release.

A change set that works under a release its workspace no longer runs, such as one started from an
older publication, cannot be published as it is. Its banner (the bar has no Publish meanwhile) offers
**Move workspace and publish** (where model administration and background jobs run): the same migration page moves the
workspace's data back to the change set's release and says it then publishes the change set. What
would stop the publication, such as a record changed both in the change set and live, is listed with
the items to be fixed. **Migrate and publish** does both in one step, or nothing; the page then names
the new publication. Through the API this is the same migration naming the change set.

The other way round, the change set itself moves onto the release its workspace runs, even when its
content does not fit that release: its banner offers **Update change set** (where
background jobs run). The same page then lists what changes in the change set: its values converted
to their new types, its records whose type changes, what the release has no place for (removed from
the change set only once accepted), and what must be fixed first, including a record the change set
changed that was also changed live since it started. Nothing live changes, and the workspace keeps
its release. **Move change set** converts the change set's content and moves it in one step, or
nothing; records it did not change then read as they are live, and it publishes as usual. A change set submitted for publication moves too and stays submitted: approvers decide the same request on the moved version, with no withdrawal or resubmission (the page says so). Through
the API this is a move of the change set, previewed and confirmed as a migration is.

Either move runs as a job that can be left and come back to by the change set. While the preview runs, the change
set's banner shows it in place of the two buttons: a bar with the step it is on (converting, laying it over the
data, checking every record, listing what changes) and **Cancel the preview**. When it is ready the banner shows
what it found (values converted, records that change type, items removed, items to fix first) and **Review and
move** (**Review and publish** for the workspace's move; **See what to fix** when items must be fixed first),
which opens the preview page. The two buttons and **Discard change set** are hidden while the job exists; if it
fails, is cancelled or expires, they return with a line saying why the last preview stopped. Anyone who may read
the job sees it in the banner.

Workspaces may run models written in different versions of the model language at once: every
version from 0.5 to 0.10 is read, written and run side by side, each workspace under its own
release. Raising a model to a newer language version with nothing else changed activates without a
migration, and a migration between models of different versions converts only what the two models
declare differently. A model in a version outside that range is refused when it is installed, with
the supported versions named, and a model file outside it stops the service from starting with what
to do; a workspace on a release a later engine wrote stays unavailable on its own, and the log says
to run that later version.

Through the API, a **mapping between two models** can be saved for moving data between workspaces
whose models differ: what each type, attribute, relationship and parent of one workspace's model
becomes in another's, which value maps and defaults apply, and how existing records are found. The
engine proposes it from the two models and the records the two workspaces already share, each
proposal with its evidence and alternatives; proposals are applied as steps marked as proposed and
then corrected by hand, with history, undo and redo. Every read says what the mapping leaves out
(types, attributes and relationships not mapped, required values nothing fills, parents the target
does not allow) and what no longer fits when either model has a newer release.

Through the API, a **move's dry run** then says, for every record chosen in one workspace, what it
would become in a workspace of another model through such a mapping, without changing either
workspace. What moves is the whole workspace, chosen types (with the same criteria as an export),
a record and everything under it, chosen records, or several of these together, read from the
workspace's current data or one of its publications. Each record and each relationship it holds
gets a row: created, updated (the record found again in the target, or matched by a unique value or
by name), refused by the target's own rules with their reason, or not moved with the mapping's
reason and the mapping step that would change it (a type not mapped, a parent neither moved nor in
the target, a relationship whose other end stays behind). A row also lists what a record leaves
behind: attributes not mapped, values that do not convert, attributes the target holds read-only,
an effective period the target type lacks; and target records of the same name that may be
duplicates. The summary counts rows by outcome, type, relationship and reason.

Through the API, **the move** itself follows its dry run: once confirmed (or at once, when asked),
what the dry run showed is copied into a new change set of the target workspace, which is reviewed
and published like any other; until then the target's data, history and consumers are unchanged.
A copied record remembers where it came from, so moving the same records again updates them
instead of creating them twice, and moving a record back finds its original (or re-creates it
under its original ID if a move deleted it). A record's history names the move and the record it
came from. A **move** rather than a copy also opens a change set in the source workspace deleting
what was copied, apart from records changed since the dry run and records that something staying
behind depends on, each listed with its reason; it can be published only after the copy. The
confirmation is refused, leaving the dry run to confirm later, when the mapping changed since,
either workspace runs another release, or nothing would be created or updated.

In the browser, **Settings › Workspaces and models › Copy and move** lists the saved mappings and the recent
moves, and **New copy or move…** (also **Copy or move data…** on a workspace's page in Settings › Workspaces, with
that workspace as the source) chooses the source and target workspaces (each named with the model it
runs) and a saved mapping or a new one, which the engine proposes before the editor opens. The
**move editor** shows both workspaces and their models, what moves (every mapped type by default,
or the whole workspace, chosen types with the collection's filters, or one record with everything
under it) and Copy or Move, then the dry run's figures (created, updated, cannot move,
relationships carried and dropped), each with its change since the last step. Below, the source's
types, the mapping by type and a pane saying why the selected row was proposed, with its evidence
and alternatives. Each row (a type's target, each field, each relationship, the parent, how existing
records are found, a default for a required field) is changed in place as one step with undo and
redo, and is marked **Proposed** while it is as the engine proposed it. Every step runs the dry run
of every item again. A mapping naming what a model lacks lists its problems instead of figures,
each linked to its row. **What cannot move** lists every item by reason, each linked to the part of
the mapping that changes it. **Start the move…** names what loads into a change set of the target
(and, for Move, the source's deletions), takes the change set's name and opens it; if the mapping
or a workspace's release changed since the dry run, nothing moves and the editor offers to run it
again. At phone width the editor's parts are tabs. The editor reads only where background jobs or
model administration are switched off. Moving a collection's selection, a parent named by type and
value, value maps and relationship attributes are set through the API.

Through the API, a draft can also be changed step by step with typed operations instead of whole
JSON: add, rename, re-key, split, merge or remove applications, types, attributes and relation
types, set where a type sits in the containment tree, allow relations between types, lay out views
and detail pages, and group an application's collections. New types get a table view and a detail
page from the server. Each request is one step of the draft's history, which can be read, undone and
redone; a step that later steps build on is undone together with them. A removal or other change to
something already released goes through when no record, value or relationship uses it (activating the
release checks the data again); when data uses it, it is refused, saying how many records, values and
relationships it would touch. The key of something released stays fixed. A JSON edit in the workbench is recorded as one
step too.

The **model editor** makes the same changes in the browser. A draft opens in it from Settings ›
Model (**Open in editor**, or straight after **New draft**, which can start from a release or from an
empty model). The model pane shows each application with its types in their containment tree, its
navigation groups, the relation types and the attribute types, each marked new, changed or released.
Choosing an element shows it with its operations: a type's attributes and relations, an application's
types and groups, where a relation type or an attribute type is used. The relationship matrix shows
which relations each type may start to each other type, and a cell allows one. Attributes and types
move with **Move to…**, or by dragging them in the model pane, which scrolls when a drag nears its
top or bottom. A type moves to another application the same way, dropped on that application or
chosen there in Move to…: it goes with every type under it, their lists and detail pages, and keeps
its hierarchy and relations; a tree view follows its top to a new parent. The issues list links each problem to
its element; the history lists every step in plain words, and any step can be undone from it, with
the steps that depend on it when there are some. If another administrator changed the draft first,
the editor names their steps and asks whether to apply the change again. **Install and activate**
does both in one confirmed step, showing the release version (proposed from the base release), the
differences and whether stored data is affected; a refused activation leaves the release installed
and says so. On a phone the panes are tabs. The JSON workbench stays one click away (**Open as
JSON**).

The editor sets everything a model holds that the engine reads, without JSON. A type's **Settings** tab
chooses the attribute that names its records, its effective period, the attributes of which a record needs
one filled and the relationships that place it under a parent. An attribute type's Settings give a number
type a minimum and a maximum, and hide an attribute or give it help text, which a type's attribute table
does for that type alone. A relation type is oriented or not, and a relationship carries attributes. An
application has a default view. On a record page, **Header and breadcrumbs…** chooses the title,
the line under it and the breadcrumbs, a table's **Sort menu and page size…** its sort fields and page
size, and a panel's **Settings…** the relationships it lists, its direction, relationship column, sort menu,
parent and ancestors. A consumer API's Settings set its contract version. An application's state is read by
nothing and is not offered. An import profile, its uploaded file and a mapping are deleted from their pages,
after a question; a person who may not do it is not shown the button.

**Preview** in a type's header shows the type's record page and its table as they will look once the
draft is active, drawn from the draft before it is installed, over a real record of a workspace you
choose (or an empty record for a new type). The page's buttons and fields are shown but disabled:
the preview changes no data. **Edit layout** opens the layout editor over the whole editor, with
**Back to the model editor**: move panels up and down or between the main column and the side, hide
or show them, rename them and choose their columns and sort; move fields, group them into new field
groups and add missing ones; choose a table's columns, filters and default sort, among them the
record's relationships, its parent's first, so a list shows and filters by each record's parent. Every change is a
step with undo and redo; each has a menu that works by keyboard, and with a mouse it can be dragged.
A type the model gives no detail page of its own can be given one in a step. After install and
activate, the record screen shows the same layout. A draft with errors is not previewed until they
are fixed or undone.

**Consumer APIs**, the second tab of the editor's left pane, lists the draft's consumer APIs. A new
one starts from the types it exposes, with their fields, Get by ID and a list per type. Each opens with
its tabs: the exposed types and their public names and the related records it serves, each served
always or only on request; its fields,
with their sources (picked in order from what the exposed types and the types above them hold), role
and default, edited in place, and the parent a record shows (its fields from the attributes of the
parent types, and related records of its own); which operations it offers, with the blocks a read may
ask for in `include`, its lists, its
XREF match rules and its custom events; its filters. Two documents an integration takes from it are
shown with Copy and Download: the **Schema** of the message consumers receive and a **Message
example**. Each has an Object type dropdown, a searchable list of the exposed types, each with its
coloured tile and the chosen one ticked: the Schema offers All types (the whole document) first, the
example shows one type, and the choice is shared by the two tabs and named in the download's file name. Every change is a step with undo. A change the consumers of the active release would
notice is marked "Needs v2" as soon as it is made, with a button that raises the contract version (keeping the previous version served unless told otherwise; the consumer API's Settings list the earlier versions, their sunset day and **Stop serving**),
and the install dialog lists each consumer API's result; activation waits until each is compatible.
Renaming a key the draft added renames it in the consumer APIs too.

**A workbook against a draft**: an Excel workbook or a CSV file uploaded to a model draft is kept
with it and read once. Its profile lists each sheet's lists (blocks of columns
between empty columns) with their header rows, and each column's filled cells, distinct values, the
types its values can be read as, whether it can identify a row, the characters that split its
values, the values that stand for "nothing" such as N/A, and the other columns, and the records of a
chosen workspace, holding the same values. A dry run then loads the whole file through an import
profile against the draft's model, as if it were installed, and says what the import would do:
records created and changed, values, relationships and the rows refused by reason, what changed
since the last dry run, and the rows behind each figure. It writes nothing; a dry run of a draft
changed meanwhile is cancelled. An import can later name the stored file instead of sending it
again.

The draft keeps its own import profile, built one step at a time like the model: which sheet loads
which type and how a row finds its record, then each column mapped to a name, an attribute, a
parent, a relationship (read as a lookup by name, split on a delimiter, or as Y/N flag columns) or
ignored, values replaced through value maps, and a lookup allowed to create the list values it
names that do not exist yet. Each step is in the draft's history and undone with Undo. The profile
follows the model: renaming a type or an attribute renames it in the profile, a moved attribute
takes its column along, splitting and merging types carry their columns, and a removed attribute
leaves its column marked as no longer mapped until it is mapped again. After each step that could
change the load the dry run runs again by itself. Installing the draft saves its profile for loading
the workbook, and any import may use "create missing values" on a lookup.

A draft's source can also be read in three ways before its columns are mapped, each a step of its own in the draft's
history: a wide sheet read as rows (the columns listed, one row for each filled cell, with the column's header in one new
column and the cell in another), rows grouped under a heading row read as the parent of the rows beneath them, and
columns repeated by blanks filled from the cell above. The new columns are mapped like any column. The readings are
part of the profile, so the dry run, the import and the profile saved for the next file read a workbook the same way.
The engine also compares one column of the workbook with the columns of another table over every row and says which
the values point at, with the figures, and says so when two match equally instead of choosing; and it keeps where the
cards of the workbook canvas sit on the draft, without that being a change of the model. The canvas itself shows the workbook beside
the model: sheets dragged onto a board make lists, a column dropped on a list, a field or a list's filters is one step, Connect
puts one list under another or relates them and fills the link from the column that names the other list's records (asked when
two match equally), several chosen columns are read as rows, the sheet's first rows let a row be the header, a column's menu
fills blanks from above and reads heading rows, a card's refused count gives the reasons and the rows (wrong values corrected
with a value map), and what the inference proposed is marked Proposed. Every gesture has a menu or keyboard path; on a phone
the menus do what the drags do. From it a draft becomes a workspace (Create workspace…), is applied to its workspace, or is
loaded into a change set; the Editor | Canvas switch moves between the model editor and the canvas, and Adjust in New from a workbook leads to it.

The canvas also edits the whole model, with or without a workbook: every list of the model in a frame per application (a switch
chooses the whole model, what the draft changed or the workbook's lists), lists and fields made by hand and renamed where they stand,
every list, field, relationship, group and application with the model editor's own operations in its menu, a panel at the right
with the editor's panels (and Navigation, Views and Consumer APIs), Find, zoom, folded cards, and issues and history at the foot.

**The editor with a workbook.** Settings › Model has **New from a workbook**: a draft of the active
release (or an empty one) with the workbook uploaded to it, opened in the editor; an open draft takes
one, or a newer one, from its ⋯ menu. While the workbook is read the editor says so; then a **source
pane** stands left of the model pane: the sheets as tabs, each with the types it loads, and each
column with its letter, its statistics in a line and its status (key, mapped, not mapped, ignored, or
an issue). Selecting a column shows it in the centre: what it feeds, how it is read and matched, its
split, whether values that do not exist are created, its value map, whether it is the rows' key, the
rows of its source the dry run refused, and its statistics; the type it feeds is marked in the model
pane, and selecting a type marks the columns that feed it. **Map to…**, from the column, by
Shift+F10 in the list, or by dragging the column onto a type in the model pane, asks which type each
row is a record of (proposed from the sheet's name), what the column holds (the name, an attribute
or a new one, the parent, a related record, a flag of a relation, or nothing) and its target, chosen
by typing and arrow keys; it starts the sheet's source when none loads that type, and is one step,
undone with Undo. A value map starts from the column's placeholders. The drawer's **Dry run** tab
shows the figures per source with what they were before the step, each opening the rows behind it.
**Load into a change set…** installs and activates the draft when the model changed (or only saves
the profile when it did not), opens a change set named after the file in a chosen workspace, loads
the stored file through the saved profile, follows the load and opens the change set's review, from
where it is validated and published. Changing the key of the selected element keeps it selected.
Map to… also reads a column as a related record matched by a unique attribute of its type, or as a
value of a related record (its name or an attribute, under a parent record named once or in another
column, created when it does not exist), and the column's centre lists its most frequent values.

**The engine proposes the model and its mapping.** New from a workbook asks what to propose: a new
application (named after the file, or as you name it), additions to the model (the sheets and
columns matched to its types and attributes first, by name and by the values its records hold in a
chosen workspace), or nothing. Once the workbook is read, the engine reads its sheets for known
shapes (the key and the name of each row, a parent repeated on every row with the columns that
belong to it, a code with its name, lists stored as text, Y/N columns of one set, cells holding
several values, translations one row per language or one column per language, columns holding
GUIDs, placeholders such as N/A, names that drift for one code) and writes a first draft into the
editor: each proposal one step of the history ("Proposed: …"), undone like any step, with the dry
run after the last. What is still as the engine proposed it is marked **Proposed** in the model and
source panes; selecting it shows **Proposed because**: what was found, its evidence and the
alternatives (a text attribute instead of a list, a list instead of a parent, yes/no attributes
instead of a set), each one step. Any change makes the element yours, and the mark goes. ⋯ ›
**Propose again…** reads the workbook once more, for instance after a newer version: what is still
as proposed follows it, what you changed stays, and where the workbook reads a column otherwise it
is an issue; a proposal you undid is not applied again. Once installed, the types read Released.
Through the API the proposals can be read before anything is applied.

**A workbook that describes a model.** A sheet listing fields with their types (lookup, flag, text,
number, date, …) and the list each lookup takes its values from, each list on a sheet of its own,
is read before anything else: the engine proposes one type with those fields, each list read from
its sheet by its ID and name, and one set for the flag fields of one target. The description
sheet's columns read **Describes the model**; nothing loads from it. A row whose ID is a placeholder
such as `?` is skipped (the dry run counts it), and a list whose sheet holds only "To be defined" is
added with nothing to load. A flat table naming the same records then comes as **additions to the
model**, after the description is loaded: its sheet is matched to the described type by its
headers, its lists to the stored lists by name, a code column to the stored records by their ID.
Where the file names a code otherwise than the stored record, the stored name stands and the
difference is shown, with loading the file's names as the alternative; values the stored list lacks
are shown with their rows and refused, with creating them on load as the alternative. What the
editor uploads is compared with the default workspace's records.

**A sheet of lists laid out for reading.** A sheet holding no table but many small lists, side by
side and under each other, under section and group titles, is read list by list: each list with
its header, the titles above it and a note under its header ("multiple answers", "multiple choice",
"free field"). Each list is proposed as a list type loading its own part of the sheet by name, the
note row skipped and the note kept as the type's description; a column beside the names filled on
most of their rows is their translation (in the language its header names, else "Language 1",
which you rename), a column of Y and N is a yes/no attribute, a column with only its header is
reported and not read. The lists under one title are grouped in the sidebar. A "free field" or a
header with nothing under it proposes nothing, and the inference says so. In the editor the source
pane shows such a sheet as its lists under their titles, each Proposed, Loaded or Not loaded;
selecting one shows the cells around it, so a value that is no value (a second header row, a
sentence) can be seen. **Adjust list…** sets the rows and columns it loads, its columns keeping what
they load when its header row moves, and can name the list after its new header; **Don't load this
list** takes it out of the load and the model in one step, and proposing again leaves it out; **Load
as a list…** reads a part of the sheet the inference left out as a list. A row under a list's header
that answers none of its yes/no columns (a role under each category) is read as a second header row
and skipped. Three lists or more of the same columns under one title, or under none, can be read as
one list under their headers: on any of them, **Read these N lists as one list under their headers**
makes a list of the headers (the categories) and one list of the values under them, each value
under its header; a value under two headers is two records, and loading the file again changes
nothing. The engine cannot tell headers that are categories from headers that are list names, so
each stays its own list until you choose this. A category's name in another language (the header of
its translation column) and the role in a second header row are not loaded; you add them.

A file of one category's items can be loaded under that category: an import profile's source sets
the parent of every row it loads, and creates it when asked. A list loaded by name finds its records
among their parent's children.

**The next version of a workbook.** Installing a draft with a workbook saves its import profile;
Settings › Workspaces and models › **Import profiles** lists the stored profiles beside the selected one: whether it
still holds against the active model, and its last load (the file, when, what it did with the rows,
and whether it is live, waiting in a change set, published or discarded, with the change set review
or the load's job a click away). On a profile's page, **Upload the next
version…** takes the new file, reads it and checks it against the profile before anything is
written: columns new, missing or renamed (a column under a new header at the same place, holding
the same values), values that name no record yet (created by the load, or refused), records whose
name in the file differs from the live record, records the file no longer names, the profile's
problems against the active model, and what the load would do (records added, changed and
unchanged, rows refused, each list with its rows). **Accept** a rename and **Ignore** a new column
from the page; each saves the profile and checks the file again. Records missing from the file are
kept unless the profile says to delete them, which happens only in a change set: the record goes
with its own relationships, and a record others depend on is refused for you to decide. **Load into
a change set…** opens a new change set with the file loaded; its review lists only what the new
version changes. A lookup column now switches its record's value when the next version names
another (a material changed from Steel to Bamboo), where the relation allows one per record.

Limits: a field's editor cannot be chosen (each value type has one); the draft editor has no control
for what a load does with missing records (Settings › Import profiles and the API set it); the
a category's name in another language is not loaded when lists are read as one list under their
headers;
dragging a list's outline on the grid is not offered (its fields set it). A consumer
API's documents are worked out from the draft; messages from real records come from the consumer API
after activation.

Evidence: [model editor](../../frontend/src/features/model-editor/ModelEditor.tsx),
[A4a runner](../../frontend/e2e/authoring-a4a-model-editor.mjs),
[preview and layout editor](../../frontend/src/features/model-editor/TypePreview.tsx),
[A4b runner](../../frontend/e2e/authoring-a4b-preview-layout.mjs),
[consumer API editor](../../frontend/src/features/model-editor/ConsumerApis.tsx),
[A4c runner](../../frontend/e2e/authoring-a4c-consumer-apis.mjs),
[model workbench](../../frontend/src/features/model-admin/ModelWorkbench.tsx),
[draft editor](../../frontend/src/features/model-admin/ModelDraftEditor.tsx),
[WP11 runner](../../frontend/e2e/wp11-model-admin.mjs),
[ADR-016](../DECISIONS.md#adr-016--separate-mutable-drafts-immutable-installation-and-activation).

## F16 — Use stable, bounded APIs

**User outcome:** A developer reads and changes reference data through stable identifiers and explicit
contracts, not screen-specific endpoints or database IDs.

The API exposes the model, workspaces, records, typed values, relationships, history, model releases,
change sets and publications. Records and relationships have stable UUIDs; model concepts have stable
keys. Every list is paged with signed cursors bound to the query, or by position, with totals on
request. Errors are structured and distinguish not found, invalid input, conflict, retired scope and
unavailable service. Integration-scale functions are F20–F23 and F25; the reference page is F24.

Every call needs an access token the engine issues (F26), and its roles must allow the operation
(F27).

Evidence: [API contracts](../API.md),
[ADR-018](../DECISIONS.md#adr-018--bind-opaque-cursors-to-query-semantics).

## F17 — Recover from concurrent changes

**User outcome:** One person's save never silently overwrites another's newer work.

Changes to records, relationships, mapping sets, model drafts and change sets, and activation and
retirement, carry an expected version. A stale change fails, keeps the user's input and shows the
current state. Publishing reports record-level conflicts and publishes nothing. On PostgreSQL, two
writers racing in one workspace can never both break a rule (a unique value, a cycle, a cardinality);
the second is refused with the same message as a single write.

Evidence: [WP9 authoring runner](../../frontend/e2e/wp9-authoring.mjs),
[write path](../../backend/app/engine/records/writes.py).

## F18 — Accessible and responsive interface

**User outcome:** Navigation and controls work by keyboard and on narrow screens.

The interface has a skip link, labelled regions, semantic tables and trees, visible focus, keyboard
menus and shortcuts, managed dialog focus, dirty-input guards, narrow-screen navigation, light and dark
mode, resizable panels and display preferences. On a phone the band under the top bar is one line:
tapping the workspace, the application (with its icon) or Live, the change set or the publication
opens that choice, so the top bar has no application tabs and the navigation drawer holds only the
collections and records; Settings returns to the application through its Back link. Settings › **Appearance** sets the theme (Current, Hearth, Studio, Instrument or Website purple, each in light and
dark; a theme sets colours, the title typeface, corners and type sizes, and from 761px Studio arranges the frame as one side
column beside a raised page and Instrument as a narrow strip with the data context as a status line along the bottom,
while the others keep the top bar and sidebar; on a phone every theme keeps the bar and the drawer) and the table
density every table starts from; a view's own density choice overrides it. It also sets the palette
of the record type colours (B, magenta and olive, or A, plum and gold) and when a record's editable
fields show their pencil: on hover and focus (the default), or faintly all the time. An automated accessibility gate (axe) and a visual
regression gate cover the main screens in both themes.

Limits: no screen-reader user testing has been recorded.

Evidence: [accessibility gate](../../frontend/e2e/accessibility-gate.mjs),
[visual regression gate](../../frontend/e2e/visual-regression-gate.mjs), [UI model](../UI_MODEL.md).

## F19 — Operate and recover the service

**User outcome:** An operator knows whether the service is ready and gets an actionable instruction
instead of a traceback.

The service reports health, runs controlled migrations, keeps the active model in the database and
refuses unsafe states (wrong database, wrong collation, unknown revision, unsupported model schema,
failed migration) with what to do. Backups and application rollback are separate from activating an
older model release. Background jobs survive restarts.

Several processes or servers can share one database: they start up one at a time, and a model
activated or a workspace migrated through any of them is served by all of them from the next request.
A page read while its workspace changed release is refused rather than shown half in each model, and
offers Reload.

An orchestrator asks two probes: whether a process is alive (it answers) and whether it is ready
(its database answers and it serves a workspace). An operator reads, from any process, which
workspaces every process serves and which a process cannot serve and why, and every process with
its background work, its database connections and its request counts, including one that stopped
reporting. Monitoring tools scrape the whole instance's metrics in the Prometheus format in one
request. The log can be written as JSON lines, and each request carries one ID that its log lines
and an internal error's reference share. Settings › **Operations** shows the same in the browser:
how many workspaces are served, the processes live and silent, the jobs waiting or running and the
webhook subscriptions failing, then each workspace and each process in detail, refreshed every 15
seconds while the page is open.

A backup is rehearsed by restoring it into a separate database and running one command against
that copy. The command prepares the copy as a start would, checks that every workspace is served
from it under its own model, counts each workspace's records, relationships, open change sets and
publications beside the live figures, and records the result, passed or failed with what to do, in
the instance. Settings › Operations shows the last rehearsal with each workspace of the copy, and
the earlier ones. Restoring a backup is the only way to restore data: a change set from an earlier
publication changes only what is edited in it.

Limits: attribute and ancestor sorts over very large parents at production scale (0.11 Q3). The
check of a restored copy runs from the command line only, not through the API (restoring needs the
database's own tools and rights).
SQLite was a development database only; the engine offers no migration from it.

Settings › **About** and **Deployment** show what the deployment runs and how it is configured, from
`GET /api/v1/system` (anyone signed in): the engine and management API version, licence and source
address, the schema languages, the active release and when it was activated, the instance's product
name, and whether AI and agent access are on; and `GET /api/v1/system/configuration` (operators): the
database's migration revision and every setting with its value, default, source and what it
controls, beside the capability groups. Secrets read only as set or not set, and the database address without its password. Settings change only with a restart.
Every settings page has **Back to {application}** in the top bar, which returns to the page Settings
was opened from (or the home page when Settings was opened first).

Evidence: [operations guide](../OPERATIONS.md), [application startup](../../backend/app/main.py),
[settings catalogue](../../backend/app/config.py), [J31 journey tests](../../backend/tests/journeys/test_j31_system.py),
[settings runner](../../frontend/e2e/u3-settings.mjs), [J12.16–J12.17 journey tests](../../backend/tests/journeys/test_j12_rehearse_restore.py),
[operations runner](../../frontend/e2e/operations-o2.mjs).

## F20 — Query and look up across the data

**User outcome:** An integration finds the records it needs with one request instead of walking the
data page by page.

- **Cross-type lookup** lists records of every type, or several named types, by name and built-in
  fields, narrowed to an application, a parent or the top level.
- **Workspace edge list** lists every relationship of any type in a workspace.
- **Model-aware query** lists one record type by field criteria with typed values, by ancestor at any
  depth and by a related record (or its absence), with one sort, chosen fields returned and up to 20
  related records included per item.

All three work in live data, a change set or a publication and page like every other list.

Evidence: [query contracts](../API.md#model-aware-query-base-09-q3),
[model query](../../backend/app/engine/reads/model_query.py),
[cross-type lookup](../../backend/app/engine/reads/object_lookup.py).

## F21 — Read by business date (`asOf`)

**User outcome:** An integration reads the values valid on a business date, separately from record
history and publications.

A record type may declare an effective period over two of its date fields (start inclusive, end
exclusive, either open). An end not after its start is refused on every write. `asOf=YYYY-MM-DD` on the
per-type list and the model-aware query returns the records valid on that date, in any context. A
consuming system asks the same question through a consumer API: a list, a record, a lookup or a batch
on a date returns only the records valid that day, names the record types it dated, and refuses a date
for a type that declares no period rather than guessing one. Related items shown with a record are not
dated. In the example model, master values carry a period. In the browser the two dates are ordinary
fields; there is no date filter yet.

Evidence: [effective periods](../API.md#effective-periods-and-asof-base-09-q4),
[on the consumer API](../API.md#business-dates-asof-on-the-consumer-api),
[ADR-038](../DECISIONS.md#adr-038--business-validity-is-a-declared-effective-period-separate-from-history-and-publications).

## F22 — Load data in bulk as jobs

**User outcome:** An integration loads or synchronises many records with per-item results and safe
retries, instead of looping over single calls.

A batch of create, update, upsert and delete items runs live or in a change set, inline (up to 1,000
items) or in the background (up to 1,000,000). A delete item can take a record's dependants with it,
as a single delete does, confirmed record by record: a preview gives each item's impact, and
applying deletes exactly that, refusing a record whose impact changed since; large deletes run as
set operations in the database. Records are addressed by ID or by a unique field's
value, so a recurring feed and a one-off load use the same contract. The same batch relates records,
makes sure a relationship exists, changes or removes one, and replaces a record's whole set of
related records with a list, keeping the relationships it already has; a record's relationship list
names each set's version, so a replacement can claim the set the caller read. The caller chooses all-or-nothing
or item-by-item; every item goes through the same rules as a single write and gets its own outcome.
An idempotency key makes a retry return the first result. A background batch can be previewed
first: it runs without writing anything and says what applying would do, item by item, and is then
applied or cancelled. Background jobs report progress, survive
restarts without repeating or skipping an item, and can be cancelled. Jobs and their outcomes are
kept for a configurable retention.

Settings › This instance › **Jobs** lists the jobs of every workspace, newest first, with
their state, result and item counts, and cancels a queued or running job after confirming (while
the deployment lets jobs be created). It also shows the batch and job limits and how long the
change feed is kept.

A job's own page says what the job did. A **copy or move** between workspaces shows one sentence and
four counts (records made, relationships made, refused, not moved), its record types and relationship
types with what was made and refused in each, and its items: refused ones first, filtered by outcome
and by reason, each with the engine's reason. A name opens the record in the source workspace, and a
refusal by a rule of the model leads to the model's page for people who open it. A job stored before
relationship types were counted shows the record types only. A **migration** shows its four counts
(converted, type changed, removed, must be fixed) and its items by outcome. A job with no items of
its own, such as an assistant's reading of a workbook, a model draft's check or a mapping proposal,
says what it belongs to and links to it where the person can open it.

An integration also exports a stated scope of a workspace as a job: live data, a change set or a
publication; chosen types, each with its own criteria; only below one record; on a business date;
with or without relationships; as JSON Lines, CSV or an Excel workbook. Everything in the file is
read at one instant, and the job says what the file holds: counts per type, the context, the change
feed position it equals, the model release, the size and a checksum. A live export is therefore a
starting point for following the change feed. The JSON Lines file sent back as a batch changes
nothing; edited, it updates only the records nobody else changed since the export. CSV and the
workbook hold the same records in one table layout, the workbook with typed cells and dropdowns. A
cancelled or failed export has no file.

In the browser, **Export** on a collection page exports what the page shows (its type, its data
context, its filters and its narrowing to a parent; the search is not carried), with other types of
the application if wanted, a date, the relationships and a format. Settings › This instance › Jobs
starts an export of any types of a workspace. A notification says the export started, and
another when it finished, with Download and the job's page, or that it failed or was cancelled. Each
job has its own page showing its state and progress as they change, its error, Cancel, and for an
export what the file holds and Download. An integration follows any job the same way through the
API: the engine pushes each change as it commits.

**Export says what it exports** (0.17 EX1). From any list view Export opens on **This view**: the file that view shows, for
editing in a spreadsheet and importable back as it is. A table gives its columns; a tree a sheet per type; a relationship
matrix a row per row record with the cells (their fields, or the linked records listed by the field the person chooses: the name, the default, or any other text field of the cell
records, with a sheet per column of the records the column offers as full rows); a relationships table a row per relationship; a grid a column group per related record; a mapping grid the mapped
target. The other choices are the view's type, its application and the whole workspace, each a sheet per type; the technical
tables stay for systems. Every spreadsheet has an "About this export" sheet, second, saying what it holds and how it loads back.

**Where a new cell goes, and how a file is read** (0.17 MC1, EX1). A relationship's candidate rules decide where a new cell record
may stand. The cell dialog offers, and an import uses, only the containers a record created there would meet the rules under;
when the rules name one place by equalities and the column has none, creating the cell creates that place with its values and
the record together, in the same change, and the dialog's "Goes in" says "(will be created)". Where the rules name no one
place, new cells go into the group under the column that already holds cells of the view (the one holding most; none on a tie); a group holding no cells is never preselected or used by an import, even as the only one, and stays choosable in the cell dialog under "Other groups (not used in this view)". Where there is none, the cell says so in plain words. An import's page has "How the file is read":
per matrix or relationship column the field its cells are matched by (a file that does not record it is guessed from the
column's existing records and says so), how many values found a record, where new records go ("will be created" for a new place),
and a choice of another field, which reads the file again; nothing is written until the file is loaded, and the choice can be
saved into the stored profile. A value that finds two records is refused, naming its row.

**Value sheets and a proposed group** (0.17 EX1, MC1). A matrix whose cells link records exports a sheet per column listing the
records the column offers as full rows (every field, the group, a hidden ID); the main sheet's cells list the chosen field and their
dropdown reads the sheet, so a row renamed or added there shows in it, while typing any other value is still allowed. On import
a value-sheet row with an ID updates its record, a row without one is a new record in the column's place (where the matrix
creates), a name typed in a cell that matches a value-sheet row is that record, one typed in both places is one record, and one found
nowhere is a new record. Where the rules give no place and no group of the column holds cells of the view, a new group, of the type the other
columns' groups have and named as most of them are, is proposed: the cell dialog says so, lets the name be changed and creates the group
with the record on one OK; an import's preview says "will create group … under …" and loading the file creates it.

From a collection page, Export also makes a **workbook for people**: one Excel workbook shaped by
the table. Its main sheet holds the columns the table shows, in its order and with its labels, the
values formatted as the table shows them, and each relationship column as every related record's
name (or a field of theirs, such as a unique code) separated by "; ". Under Advanced the user picks
the columns and their order, the field a relationship column shows, and which relationships get a
sheet of their own: the records the exported ones own (their translations, say), or the
relationships themselves with their values. The header stays in view and can be filtered, the name
and relationship columns are coloured as their kinds of record are in the app, and the record's ID
and version sit in hidden columns. A column that cannot say what to change (a relationship edited on
its own sheet, a field that identifies nothing) is marked "(not imported)". Imported back from the
page or Jobs without choosing a profile, the workbook is read as it was written, and the
import's page says so ("Read as exported from System values on 10 Oct 2026"): an untouched workbook
changes nothing; edited values, names and rows change exactly those; a list of names replaces the
record's relationships of that kind, a relationship sheet adds and changes relationships but never
removes one; a record changed by someone else since the export is refused. Clearing a cell clears
nothing, as for any import. An integration asks for the same workbook through the API.

The workbook is also made for filling in. Under Advanced, a relationship whose records belong to the
exported ones (translations, say) can be laid out as **columns per parent**: one row per record and,
for each parent those records stand under (each translation group), a column per chosen field,
headed with the parent and the higher level the records are unique within (its language). Parents
holding records come by themselves, and others are added with the record search, so a new language's
group arrives as an empty column: filled in and imported, it creates every translation in that
language, each under the group and belonging to its row's record. Cells that name one other record
(a single relationship, a relationship sheet's related record, a parent or an owner) offer a list to
choose from, taken from a sheet of the records that relationship may choose; and every cell has a
border.

An integration imports a file the same way, as a job, into live data or a change set: an Excel
workbook or a CSV file through an import profile, or a JSON Lines file of bulk items, or an export's
CSV or workbook sent back. A profile is kept in the engine, under a version, and says how the file's
sheets and columns become records and relationships: which type each sheet loads, which column finds
an existing record, which columns hold names and values, which name a parent or related records
(by name, ID or any value, a cell split into several, or a column per record ticked), value maps
for placeholders, and records that belong to each row's record, such as its translations. A
profile is checked against the model when it is saved and whenever it is used, and every problem is
named where it is. The import finds the records a row names among the existing ones and those the
same file loads, loads parents before their children, and names each outcome by its sheet and row.
A row that cannot load is refused with every cell that failed and why (a value that does not fit, a
name that finds no record or several, one key on rows that disagree, rows that are each other's
parents); the other rows load, or with all-or-nothing none do. A file that does not fit its profile,
or cannot be read, changes nothing. An unchanged export sent back changes nothing.

An import can be previewed first: the whole file is read and tried against the data without
changing anything, and the job then says what loading it would do (how many records would be
created, updated or left unchanged, which rows would be refused and why, and whether the chosen
policy would load anything) together with a report per column of how its cells were read (empty,
converted, mapped, refused, or for a column naming records, found, not found or ambiguous). Outcomes
read row by row. A very large file is previewed in part, saying how much was tried. Confirmed, the
import loads the file as it stands then, so data changed meanwhile counts; cancelled or left, it
ends without writing.

In the browser, **Import** on a collection page loads a file into the data the page shows, live or
its change set, and **New import** on Settings › This instance › Jobs loads one into a chosen
workspace's live data or one of its change sets. The user picks the file, a stored profile or none,
whether the rows that can load load or nothing does unless every row loads, and whether records the
file finds are updated; the import is always previewed first, and its page opens at once. It shows
what loading would do, the refused rows with each failing cell and its column, and how each column
was read, with columns worth checking marked; **Load the file** loads it and **Cancel import** ends
it. After loading, the page shows what was applied and how to load the refused rows: correct them in
the file and send it again, and rows already loaded come back unchanged. A notification says when a
preview is ready or an import finished, unless its page is already open, and a collection reloads
when an import this tab started loaded into it.

Record IDs are unique across the instance, so a file naming records by their IDs, such as an
export, names another workspace's records when it is sent to a second workspace. Such a file loads
there as that workspace's own records: each record gets an ID derived from its original ID and the
workspace, so the file's parents and relationships arrive whole, the same file sent again changes
nothing, and a workspace's types can be loaded file by file. The browser does this by default and
says so above the preview; an integration asks for it. Refused instead, the import says why above
the preview, and each refused row names the workspace its record belongs to. Nothing links the two
records after the load.

Limits: notifications reach the tab that started the job while it is open; profiles are written
through the API (their editor is 0.10); a relationship of another workspace edited or removed by its
relationship ID is refused (exports carry none); refused rows are listed, not offered as a file to download;
the relationship view in the browser still saves one related record at a time.

Evidence: [batch contracts](../API.md#batches-and-jobs-base-09-b1-b2-b3),
[exports](../API.md#exports-base-09-j1),
[jobs](../../backend/app/engine/jobs/),
[ADR-036](../DECISIONS.md#adr-036--a-batch-is-a-job-one-mechanism-for-bulk-writes-imports-and-exports).

## F23 — Declare consumer APIs and read through them

**User outcome:** A model administrator defines the read-only contract other systems will use, and
cannot break it by accident.

The model (schema 0.9) declares consumer APIs in the order a reader asks about them: which record
types they expose and under which public names, which operations they offer (reading by ID,
looking up, resolving in a batch, lists, events), what a business object looks like, how it is
looked up, how reads are filtered, and a contract version. A business object is written in the shape of
its type: the fields and related records the type holds, not every one the definition names. Whatever an author leaves out takes a
sensible default, and an integrator or the UI can read a definition with every default written out.
Every reference is validated, and a mistake is reported at the place the author wrote it. Comparing
releases reports contract changes, and activation refuses a breaking change without a higher contract
version, such as no longer offering an operation. A definition written for the earlier model language
can no longer be submitted; releases installed with one keep working unchanged.

A consumer API also declares the change events its consumers will be told about: which record types,
whether creations, updates or deletions, and which of the fields and related-record blocks count as
an update. The declaration is validated and is part of the contract, so a release cannot quietly
tell consumers less.

A consuming system follows those events: in the order the changes were made, from a position (the
start, or the moment a publication it read was made), a page at a time, resuming where it stopped.
Each event names the record, what kind of change it was and which watched fields or blocks changed,
including changes to records it shows (its parent, an ancestor's name, a related record), and by
default carries the record itself as a read of it would answer, so the consumer need not ask again.
Events can be narrowed like a list. A consumer that fell behind longer than the retention period is
told which publication to read again.

Where a deployment turns them on, an operator subscribes a web address to some of a consumer API's
events in a workspace, narrowed like a list, and chooses how they arrive: one change per request or
several together (up to a size the operator sets), each with the record or as a notification only,
in the engine's own JSON or as CloudEvents, the open standard many event tools read. Any host and port is accepted, over HTTPS; plain HTTP only to `localhost`, `127.0.0.1` or `::1`. There is no host allowlist. The engine makes
the key that will sign every delivery and shows it once. The operator can read, list, edit, pause,
resume and delete subscriptions. A new model release that no longer offers what a subscription asks
for, or that changes its contract version, pauses it with the reason, as does retiring its
workspace; resuming checks it again, and after events it missed have expired the operator is told
which publication to read again and can resume from now on instead.

The engine sends each subscription's changes to its address as they happen, in order, signed with
its key so the receiver can tell the request is genuine: one change per request, or, batched, the
changes waiting, up to the subscription's size and at most 1 MiB per request. Requests go one at a
time to keep the order, so for bulk changes batching is much faster. A receiver
that does not answer is tried again, with growing waits, for up to a day, and nothing later is sent
past the change it missed; the subscription shows the attempts, the last error and when the next try
is. After a day it is paused with the reason, and resuming sends everything from the first change
the receiver did not take. A subscription is also paused, with the reason, when its address's host
is no longer allowed, when a record its filter names no longer exists, or when changes expired
before they could be sent; the operator can then resume from now on and re-read the data.

Settings › Connections › **Webhooks** does all of this on a page. A webhook has a name of its
own. Creating one asks for the name and address, its source (a consumer API, or the workspace's own events: a change set submitted, approved or sent back) and workspace, its events (all,
or a few chosen from a searchable list) and any filters (added one at a time, their values typed as
tags), and how requests are made (one event per request or batched, with the object or the
notification only, RDM JSON or CloudEvents 1.0), and shows the signing key once. Each webhook's page has two tabs. **Configuration** shows
whether it is delivering, retrying or paused, the reason and what fixes it, and edits, pauses,
resumes (from the first change not taken, or from now on), **rotates its signing key** and deletes it.
**Rotate key…** makes a new key and shows it once; for the time chosen (24 hours unless changed, up to
7 days) each delivery is signed with both keys and the receiver accepts either, so it can switch
without missing one, and **Stop it now** is for a key that leaked. **Deliveries** lists
every change sent or being sent, newest first, with its status, attempts, the receiver's answer and
when it went; opening one shows each attempt with how long it took, the request exactly as sent and
the receiver's answer, as formatted JSON, and can send it again by hand, as it was sent, whatever
happened to it (a delivered one only after confirming), in the format it was first sent in; the
receiver can tell a repeat by a header.
Deliveries are kept for a week by default. A workspace
that cannot be deleted because of its subscriptions lists them, each linked to its page.

A consuming system reads one business object through a declared API by its record ID, at the
API's contract version: exactly the fields the definition declares, values in their declared types,
the parent and the path of ancestors, and the related records each projection names (one object or
a list, by the relationship's cardinality). The parent's fields have the same names as the object's
own, a definition may show more of the parent (its attributes, related records of its own), and a
projection can name each related record's type. A related block the definition serves on request comes
only when the read names it in `include`, and a filter may narrow a parent's block. It reads live, published data in the default workspace
or the one it names, and every answer says which workspace it read. Work in a change set is never
visible until it is published.

It also reads a declared list of business objects page by page: every record of the list's type, or
those anywhere below a parent record it names by ID, in the list's declared order. It pages forward
and back, jumps to a row or the end, seeks a value and asks for a total. The definition's parameters
narrow a list and a single read alike: by type, by an ancestor, by a related record or by the items
of a projection, with several values as alternatives.

It also looks business objects up by what it knows: a code, a record ID, a name, or a value of a
related record, such as another system's code for the same thing. Each term scores the matching
records by the weights the definition declares, the best first, so a lookup by an exact code finds
that record ahead of records whose names merely contain it. Several terms can be sent at once. The
results page like a list and always carry a total, or the system asks for exactly one result and is
told when nothing, or more than one equally good record, matched.

The system can narrow a lookup by what else it knows, with the same parameters as a list: the type
it expects, the codelist or region a value belongs to, a related record, or the system whose code it
holds. Only the matching records that every parameter keeps are results, with unchanged scores, so a
parameter can turn an ambiguous lookup into a single answer. A parameter over a projection can also
be declared to limit which related records score: a lookup of another system's code then finds only
the records whose code in that system matches.

A system translating a file of codes resolves up to 1,000 of them in one call. Each item is a
lookup or a record ID, with parameters shared by every item and its own where it differs, and each
gets the answer a single lookup for exactly one result would give: the record, or why there is none
or more than one, or why the item itself was refused, in the order sent.

A consuming system can also translate a value from one representation to another in the same read:
"code X in system A, what is it in system B?", or a value's translation in another language. Any
read (a lookup, a record by ID, a list, a batch) names the representation it wants, through a
parameter the definition marks as a possible target, and each record carries the matching related
item as its target. What is found, its score and its order do not change. Where the read answers
one record, the target must be one item: none and several are told apart, each naming the record.

A consuming system that must read one consistent state, an extract read page by page over minutes
or a file of codes resolved against a fixed state, reads a publication instead of live data: by its
ID, or the workspace's current one. Every read answers from what the publication holds, whatever
has changed live since, and names the publication it read. An extract started on the current
publication finishes in it even when a newer one is published meanwhile. A list of the workspace's
publications shows which is current and where to follow changes from after reading one. A
publication is read with the API's contract as it stood when it was published: after a new contract
version, a publication made under a release that declared another contract version of the API, or not the
API at all, is refused (`409 PUBLICATION_CONTRACT_MISMATCH`); older publications that declared the same
version still read. Every read also
tells a client or cache whether what it holds is still current, so an unchanged answer is not sent
again.

Limits: matching on part of a value needs at least 3 characters; a shorter term matches whole values
only. A lookup whose terms match more than 10,000 records is refused, asking for a more specific
term, whatever parameters narrow it; a lookup for exactly one result that its whole-value matches
already settle is answered without that count. A lookup holds at most 100 terms, and a batch at most
1,000 items (a setting). A read names one target.

An integrator finds the consumer APIs in an index, each with its name, contract version and the
address of its own OpenAPI document. That document is the API's typed contract at its version: every
path written out with the API's name and version, a schema for each exposed type with that type's fields and
related records (named by its public name, and shown by the reference page's schema picker), an example per
type, the parameters each read takes, its limits and its refusals. A client generated from it reads the API's
real answers. An object carries only the fields and related records its type holds: a country has no
currency's fields, with `null` only where the record has no value for a field its type holds. When a
release raises the contract version, the index and the document move to the new version. The author can keep the previous version served beside the new one, with the `Deprecation` header and an announced `Sunset` day, until they stop serving it: each kept version is in the index and answers every route from the current data in its own shape, and a webhook set up under it keeps receiving that shape.

Settings › Connections › **Consumer APIs** shows each consumer API of the active release, read
only: its name in the address, contract version, base URL and OpenAPI document (each with a copy
button), a link to its source in the API reference, the record types it exposes under their public
names, its lists and its events; it links to the release that declares it. The bundled example
model declares one small consumer API (master data, with an event for changed codelist values), so
a fresh installation has one to show.

A definition alone reproduces the answers of the consumer API the design started from (an API
gateway over the source platform's reference data), apart from the documented differences: a
consumer moves to the engine by writing a definition.

Evidence: [consumer API design](../CONSUMER_API.md),
[contract check](../../backend/app/engine/model/consumer_contract.py).

## F24 — Read the API reference

**User outcome:** A developer explores and tries the API from a page served by the engine itself.

`/docs` renders the management API's OpenAPI document with Scalar, and beside it every consumer API
the active model declares, each labelled with its name and contract version and switched to from the
page's source menu. A model release that adds, removes or re-versions a consumer API shows on the next
page load. Settings › Connections › **API reference** lists the same sources with their versions,
each linked to its source on the page and to its OpenAPI document. The script is bundled, so the page works without internet access and loads nothing from
elsewhere; a setting loads it from a CDN instead. Its "try it" console calls the engine that served it as the person signed in at the browser, so a
request is answered or refused as the application would; a client's token can be pasted over theirs.

Evidence: [API reference page](../API.md#api-reference-page-base-09-v1-v2),
[reference module](../../backend/app/management/reference/__init__.py).

## F25 — Follow changes in order

**User outcome:** An integration keeps another system in step with a workspace by reading what
changed since it last looked, instead of re-reading everything.

Every change to a workspace's live data gets the next number in the workspace's change feed, in the
order the changes were saved, with no gaps. An integration stores the last number it processed,
reads on from there a page at a time and knows it is up to date when it reaches the latest one; after
an interruption it continues from its stored number and recognises anything it has seen by its
number. Each entry says what changed (a record or a relationship, created, changed, removed or given
another type), which fields and attribute types were affected (never their values) and why: a user's
change, a bulk job or a publish. Publishing a change set lists each record and relationship it
changed, then the publication itself, so the publication matches live data at its number. Readers can
filter by kind and by record type. Work inside a change set does not appear until it is published.

Entries stay readable for a retention period, 30 days unless the operator sets another. An
integration that comes back after longer is told its number has expired, and which publication to
re-read: it reads that publication, then follows the feed from the publication's number and misses
nothing. Entries after the workspace's current publication never expire, and a workspace with no
current publication keeps every entry, so there is always a way back.

Limits: re-synchronising from an export instead of a publication follows with export jobs.

Evidence: [feed contract](../API.md#change-feed-base-09-f1-f2),
[positions](../../backend/app/engine/records/feed.py), [read](../../backend/app/engine/reads/feed.py).

## F26 — Sign in and manage one's sessions

**User outcome:** A person signs in once and works for the day; a system calls the API with its own
credentials; nobody reaches the data without either.

Opening the application without a session shows its own sign-in screen (0.12 I5), which follows the
saved theme, names the instance's product beside the refiroo mark and says what refiroo is for, and
asks for an e-mail address and password, a passkey or a provider's button (the engine's own page stays for
outside web applications); signing in returns to the page asked for.
The session renews itself while the person works and ends after 12 hours without use (`SESSION_IDLE_HOURS`) or 14 days in
all (`SESSION_DAYS`). A wrong e-mail address or password is refused without saying which was wrong; after repeated failures
each attempt waits longer, up to fifteen minutes, but the account is never locked. The account menu
names the person and leads to Settings › Account, where they change their password and see where they
are signed in, signing out one browser or all of them. An administrator signs a person out everywhere,
deactivates them (their access ends at once) or makes a one-time link that sets their password, for a
new person or a forgotten password. Where mail is set up the sign-in screen offers Forgotten your
password?: the person types their e-mail address, is told the same whoever they name, and
receives a link to choose a new password only if they have a local password and an address. Systems obtain tokens with a client's credentials (F16).

The organisation's sign-in provider (OpenID Connect: Entra ID, Google, Keycloak and others) is added
on Settings › People and access › Sign-in, with the address to register there shown to copy; the sign-in page
then offers "Continue with" it, and the provider's own multi-factor sign-in applies. The e-mail address is the sign-in name and is unique (ignoring case); a provider's
person is still matched by the provider and its subject, never by e-mail, and needs an e-mail claim: a first sign-in
without it is refused, saying the provider's administrator adds it, and so is one whose address another person holds.
A provider's address is taken only when the provider confirms it (`email_verified`) unless **Trust the e-mail addresses it
sends** is on for that provider (off for a new provider; turn it on only where people cannot set their own address); an
unconfirmed address is refused with a message to ask an administrator. A person signing
in through it for the first time is created with their name and e-mail from the provider, and the
provider's groups become groups of the engine, listed under the provider, whose membership each
sign-in updates; roles granted to such a group, even before anyone in it has signed in, apply to its
members. Once a provider works, local sign-in can be turned off: only the administrators made on the
server keep a password, as the way back.

Limits: someone who already has a local account becomes a second person at their first provider
sign-in, whom an administrator links to the first (their roles and history stay with the first);
signing out of the engine signs the person out of the provider only where that provider's setting is
on, and someone removed in the provider keeps an open session until it lapses unless deactivated
here. What a person may do is F27; people and signing keys are managed in Settings ›
People and access, clients in Settings › Connections (F27). Local accounts have a password, and an authenticator app with recovery codes that
each person adds on Account and an administrator can require; a sign-in provider brings the
organisation's own multi-factor sign-in. A person can also add passkeys on Account, made on the
engine's own page, which sign them in alone or after a password; they lose their use if the engine's
address changes host.

An administrator can take a person's own sign-in out of their hands, for an account several people share
or one on a kiosk or a training machine: ticking "An administrator manages this person's sign-in" on the
person's form, when creating or editing them. That person cannot change their password, set up or remove a
second factor or recovery codes, add, rename or remove a passkey, or sign out any browser but the one they
are in; their Account page hides those parts and says an administrator manages the sign-in, and the engine
refuses the same requests from a client with `SIGN_IN_MANAGED`. Asking for a new password by their e-mail
address is answered as for anyone and sends nothing. An administrator still sets their password with a link,
removes a second factor or a passkey and signs them out. Wrong passwords typed for the account's name still
slow its sign-in for everyone who uses it. An instance that requires a second factor does not ask such a
person to set one up.

Evidence: [authentication contract](../API.md#authentication), [OPERATIONS](../OPERATIONS.md#signing-in-from-the-browser),
[provider sign-in](../../backend/app/engine/identity/provider_sign_in.py),
[sign-in](../../backend/app/engine/identity/sign_in.py), [sessions](../../backend/app/engine/identity/sessions.py),
[browser session](../../frontend/src/api/session.ts).

## F27 — Control who can do what

**User outcome:** Each person and system can do exactly what their roles allow, in the workspaces
where they hold them, through every channel; a security administrator decides who holds what.

A role is a set of action groups named after the work they allow: browsing a workspace, editing
live, working in change sets, publishing, bulk work and imports, copying and moving, model
authoring and release, workspace, integration and security administration, the change feed and
operations. Nine roles come predefined (Reader, Contributor, Data steward, Data owner, and the
administrators and operator); a custom role is made from scratch or copied from another. A role is
granted to a person, a system or a group of people, for the whole instance or one workspace, and a
workspace grant may narrow what may be changed to some applications or record types. The grant
dialog makes several grants at once: roles ticked as cards in several workspaces or the whole
instance, consumer APIs ticked in a grid of APIs by workspaces, with what is already held shown and
not granted again. A narrowed
grant allows writing the records of the applications and types it names, live, in a change set, in
a batch or an import, by publishing a change set, by moving records into the workspace, or by
changing a record's type; a relationship may be written when either of its records may. A batch,
an import or a move refuses only the items of other types and names their type; publishing a change
set that holds another type is refused whole. A grant naming a type the workspace's model no longer
has is shown as stale and allows nothing for it. A Reader reads a workspace and changes nothing; a
Contributor changes records only in change sets and cannot publish. A background job runs with the
rights of the person or system that asked for it, as they stand at each step: if they lose them the
job stops and says why, while they can still see and cancel their own job. A file uploaded for an
import profile is seen by the one who uploaded it and by those who may import in its workspace. Anything a caller's roles do not allow is refused, naming the action, the action
groups that would allow it and the workspace; lists of workspaces, jobs and subscriptions show only
what the caller holds a role for. A change to a role or grant applies on the caller's next request.
The engine never lets the last security administrator be removed. Settings › Account shows, workspace
by workspace, the person's roles (each once, with the groups it comes through) and what they may read,
propose, change live, publish and approve; a limited permission is a count that opens what it covers,
application by application, with the roles giving it; roles across the instance are listed beneath. On a
narrow screen each workspace stacks. The account menu names the roles held in the workspace open.

A security administrator manages all of it in Settings › People and access. **People** lists everyone with
the roles they hold, searched by name and shown active or deactivated; a person's page edits their
name and e-mail, makes a one-time password link (shown once, and mailed to the person when mail is set up and they
have an address), signs them out everywhere, deactivates or restores them, and lists their roles, directly
or through a group, and their groups. **Groups** creates, renames and deletes groups, grants them
roles and adds or removes members: several at once, searched and ticked or pasted as a list of
e-mail addresses that is checked first (each line saying whom it names, or that
nobody has it), and several ticked members removed together (0.12 SP1b). **Roles** shows every role against the action groups; a custom
role is made empty or copied from any role and edited in place. A workspace's page in Settings ›
Workspaces shows its **Access**: who can do what there, granted in the workspace or for the whole
instance. One dialog grants a role from each of these places: who, or where, the role, and
optionally the applications and record types writes are narrowed to, with a sentence saying what
the grant will allow. A role that can only be held for the whole instance, such as Security
administrator, is never granted in a single workspace. The Security pages are shown only to
security administrators. A person's page ends with their **recent activity**: what was done to
them or by them in Security, newest first, each saying who did it: created, granted or ungranted a
role, added to or removed from a group, a password link made or used, signed in (with the address)
or a failed sign-in, deactivated. Every change to access and every sign-in is recorded so, and the
API lists them for a person, a system or the whole instance; no record holds a password, secret or
link. Their changes to data stay in the workspaces' history. Like a record's history, the activity
is grouped under a heading for each day, one line each, filtered by kind (signing in, roles and
groups, account) and shows the 10 newest, then 20 more, with Show fewer (0.12 RA1).

A system reads a consumer API only where it is granted that API: a security administrator grants a
client (only a client: people read through the management API) one consumer API in one workspace, and the system then reads that API
there and nothing else; another API, or the same API in another workspace, is refused, and the list
of consumer APIs it gets names only those granted. No role opens the consumer APIs. A workspace's
Access lists such a grant as "Consumer API: *name*" and removes it like any other. Each consumer
API's OpenAPI document tells a generated client how to obtain its token. A webhook subscription names
the person or client that created it; administrators manage it as before.

**Clients** in Settings › Connections lists the systems that call the API, each with what it may use
(its consumer APIs and where, its roles) and when it last obtained a token, searched by name and
shown active or deactivated. A new client's ID and secret are shown once. A client's page says who
created it, renames it, deactivates or restores it, and **rotates its secret**: a new one is shown
once, and the current one keeps working for an hour, a day or a week so the system switches without
a gap, or stops at once for a leaked secret; secrets are told apart by their last four characters,
and the previous one can be ended early. A deactivated client's secret can be rotated too (a leaked one: deactivate, rotate, then restore, and only the new secret is valid); the new secret takes effect when it is restored. Its **Access** grants it a role or a consumer API through
the same dialog, which now asks what to grant: a role, or a consumer API of the chosen workspace's
own model. The page lists the webhooks it created (for someone who administers webhooks), its
recent activity and, for someone who reads data, its changes. A webhook's page names who created
it. **Signing keys** lists the keys access tokens are signed with, which change every 30 days on
their own; a new key can be started at once, and the current one retired at once after a leak.

The interface offers each person only what their roles allow in the workspace open, and a piece of
work only when they can finish it: nothing is shown disabled. A Reader sees records, relationships,
trees and matrices with no way to change them, and the band at the top says "You can read this
workspace" and whom to ask. A Contributor, who may change records only in change sets, sees
**Propose a change** on a record (and "Propose a new …" on a collection): the first time it asks for
the name of a change set of their own, then opens the record in it to edit; later it continues
their newest change set, which the band names with its count of changes; publishing is not offered,
and the band says who publishes. A person whose writes are narrowed to some record types sees edit
controls only on those, and the band names them. Imports, bulk changes and moving several records
at once appear only with Bulk and import; Publish, Withdraw and the change set's migration only with
the groups they need; a move's target lists only workspaces where Copy and move is held. The
application opens in the default workspace when the person may read it, otherwise in the first
they may read; with none, it says so plainly, names their roles and leads to Settings (a security
administrator to People). The workspace selector lists only workspaces the person may read, and
Settings lists only the pages of groups they hold somewhere. The engine still checks everything; a
refusal (a role changed meanwhile) is shown as worded and the page follows at once.

Limits: a
client's secret overlap other than an hour, a day or a week, or none, is set through the API;
secrets made before 0.12 SP2 show no last four characters; a request is withdrawn to be edited (an edit does not withdraw it in the interface); an import into a narrowed grant is offered before its file is read, so rows of
other types are refused in its preview.

Evidence: [authorization contract](../API.md#authorization), [OPERATIONS](../OPERATIONS.md#roles-and-grants),
[catalogue](../../backend/app/engine/authorization/catalogue.py), [route check](../../backend/app/management/access.py),
[Clients page](../../frontend/src/features/security/ClientsPage.tsx), [SP2 runner](../../frontend/e2e/sp2-clients.mjs).

## F28 — Send mail

**User outcome:** An administrator connects refiroo to the organisation's mail server once, and knows
it works before anyone depends on it.

An administrator with Security administration opens Settings › This instance › **Mail** and enters the
mail server: its name and port, how the connection is secured (STARTTLS or TLS; unencrypted only for a
relay on a trusted network, and then without a login), a user name and password if it asks for one,
the address mail comes from and the address people reach refiroo at, which the links in mail point to
(empty: the first address refiroo is allowed to be reached at). The password is stored sealed and is
never shown again. **Send test message** sends one to an address at once; if it cannot be sent, the
page says what failed: the server could not be reached, the secure connection failed (a certificate
the host does not trust included), the login was refused, or the server refused the address.

**Microsoft 365 (0.13 MS).** Where SMTP with a login is not possible, the administrator chooses
**Microsoft 365** at the top of the same form instead and picks one entry of the **Sign in with** menu (client secret, certificate or, below, a managed identity): the tenant ID, the application (client) ID, a client
secret or a certificate (its private key is sealed and never shown; the page shows the certificate's
thumbprint and when it expires) and the mailbox mail is sent as. The page lists what to set up in
Microsoft Entra first (an app registration, the Mail.Send permission with admin consent, and an access
policy that limits the application to that mailbox). One method is used at a time; saving one replaces the
other's settings. Where refiroo runs on Azure the credential can be a **managed identity** instead (no secret is
stored): the identity of the host in the organisation's tenant, or, for refiroo hosted in another tenant,
a user-assigned identity that is a federated credential of an app the organisation has consented. The page
lists what to set up per case, and says that mail fails as a refused login where refiroo does not run on an
Azure host with a managed identity. Mail is sent with Microsoft Graph, looks the same as through SMTP, and lands in the
mailbox's Sent Items. A refused sign-in or missing consent shows as a refused login with what to change; a
mailbox that does not exist keeps the message waiting, as with SMTP, until it is corrected or 24 hours pass. A bad recipient address is reported later by
Microsoft as a bounce to the sending mailbox; refiroo does not read bounces and shows the message as sent.

Mail the application sends is never sent while someone waits: it goes into an outbox and is sent in
the background. A message that fails is tried again after half a minute, then after longer waits up to
an hour; an address the server refuses for good fails at once; anything else fails after a day. The
**Messages** list on the same page shows what waits, was sent and failed, with the reason of each
failure and when it was last tried; a message's text is never shown, and is erased once it is sent or
has failed, since it holds a one-time link. Without saved settings nothing is sent, and everything
else works as before. Each change to the settings is recorded as a security event.

**Security messages** (0.17 SM1). When a person's password is changed or reset, or an authenticator app or a
passkey is added or removed, they are mailed a short message saying what changed and when, and that they should
tell an administrator if it was not them. It holds no code and no link that signs in, a person cannot switch it
off, and it is not sent when mail is not set up or the person has no e-mail address (the change is made
either way). It goes through the e-mail template like every other message.

**Inbox notices by mail.** On Settings › You › Notification email a person who has an address can switch on "Email me when
something arrives in my inbox" (off until then) and, under it, choose which kinds of notice are mailed: one setting for
each of a change set waiting for approval, one of theirs approved, one of theirs sent back, and a job of theirs that
finished, failed or waits for confirmation (all on until they switch one off). A kind switched off stops the mail only;
the notice still arrives in the inbox. Where nothing can be chosen (mail not set up, no address, a client) the page says
so in a sentence. Each notice that arrives afterwards is mailed once, within a
day, as a short plain-text message that says what kind of thing is waiting (a change set to approve, a decision
on theirs, a job of theirs that finished) and links to refiroo; it never names a record, a change set or a person.
The switch is not shown where it cannot work: mail not set up, no address on the person, or a client (which has
an inbox but no mail). Notices from before switching on, ones already read and a client's are not mailed; while mail
is not set up notices wait and are mailed once it is.

**Digests and following (0.16 AO3).** Each kind is also choosable as **in the digest**: a person picks At once (what every
kind is until changed), Digest or Off for each, and every morning or Mondays at 07:00 in their browser's time zone; the page
says when the next digest is. One message says how many notices of each kind wait, lists up to 50 newest first with a link
that opens the notice, and gives a job's counts while the job is kept; it names no record, change set, workspace, person or
file, and no AI writes it. No new notice, or everything read before then, gives no mail. A Follow toggle on each workspace card
on Home puts a notice in the person's inbox when a change set is published there (from a request or directly, not their own);
Settings › You › Notification email lists the followed workspaces with Stop following. A follower who loses Browse there is no longer told.

Limits: the page has no way to send a failed message again; there is no mail for clients, no choice of the digest's hour or an
evening digest, and no names in a digest (D432); there is no mail provider's
API other than Microsoft 365's (Graph) beside SMTP; the organisation sets up SPF and DKIM for the from address's domain.

Evidence: [mail contract](../API.md#mail), [OPERATIONS](../OPERATIONS.md#sending-mail),
[outbox](../../backend/app/engine/mail/outbox.py), [sender](../../backend/app/engine/mail/sender.py),
[Mail page](../../frontend/src/features/settings/MailPage.tsx), [M1 runner](../../frontend/e2e/m1-mail.mjs).

## F29 — Use AI proposals

**User outcome:** An organisation lets an AI provider suggest improvements in the screens people
already use, decides how much of its data may leave, and can see every request that was made.

Two server settings switch AI on, each for its own work. The assistant, which loads a workbook or changes
records from a few words, is switched on by the command that starts its session alone; it needs no provider.
The AI provider, set separately, serves the suggestions in the screens (today, targets in the mapping grid)
and nothing else. Either can be on without the other.

An operator sets the provider in the server's settings: the Claude API with the organisation's key,
any endpoint that speaks the common chat-completions protocol, which also covers a model the
organisation runs on its own machines, or Claude Code (`AI_PROVIDER=claude-code`, built into the engine: one headless
call per request with no tools, signed in as Claude Code is and needing no key). They choose how much may be sent: names, headers and types
only; also a few sample values; or also the record values a feature needs, up to a set number. A
setting that cannot work stops the server from starting and names the setting. With neither the
assistant's command nor a provider, nothing is sent anywhere and no AI action appears.

On Settings › This instance › **AI**, a person with Operations first sees what is switched on: the assistant
(its command is set or not) and the provider (set or not), each with a line on what it gives. With neither,
the page says so and nothing is offered. They also see the provider and model, whether a key is set
(never the key), what may be sent and which features are offered; **Send a test request**
sends a request that holds no data and says whether it was answered or what failed (the key refused,
the provider not reached, an answer it could not read). Below, every call is listed: when, what for,
who asked, the model, how much went each way and how it ended; and the totals of the last 30 days.
The text sent and answered is kept only when the operator switches that on, for a few days.

Who may ask is set by role: **Use AI proposals** is part of the Data steward, Data owner, Model
administrator, Workspace administrator and Integration administrator roles. A person without it is
never offered an AI action.

**Ask a list in words.** On a table list, where a provider is set and the person holds Use AI proposals
in the workspace, a Search | Ask switch sits beside the search box (it is not drawn on mapping grids, trees
or the Changes page). In Ask, Enter sends the question, "Asking…" shows with Cancel, and the answer becomes
ordinary filters: pills the person edits or removes, and the line "Your question became these filters.
Change or remove any of them." The provider is sent the question, today's date and the list's field
names, every relationship of the type included whether the list offers it in + Filter or not; where the
instance allows values to be sent (not at the lowest send level) it is also sent the names of a
relationship's records when there are at most 50, so "above 100 km" can pick "120 km", "150 km" and
"300 km" by their meaning. The records a question names ("under Webshop") are found by refiroo, by exact
name first and otherwise a single partial match. A part the list cannot express (an order, who changed a record, a record
not found or named by several) is named, nothing is applied, and the filters that could be built are shown
as dashed pills with **Use these filters**; a failed question is one sentence and the words stay. It works
in a change set and a publication too, where the list has no created or updated time to filter by. Lists
also filter, in the filter bar, by records with **none under** or **any under** a record in a relationship
(at any depth), and a live list by **Created** and **Updated**.

The feature there is in the mapping grid: **Propose targets** asks the assistant for a target for each
unmapped value of the view (within its search and parent, if set), into the change set that is open or
a new one. The assistant is given only the targets the grid itself would offer: all of them when
there are up to a hundred, otherwise each value's twenty closest by name. A job works through the
values in batches, shows how far it is and can be stopped; what it already wrote stays. Each proposal
is an ordinary mapping in the change set, marked "Proposed by the AI" with its confidence and a
one-sentence reason; **Proposed** in the status filter lists only those, and changing a target makes it
the person's own, without the mark. The result says how many were proposed, how many were left
unmapped because no target was likely enough, and how many were changed by someone meanwhile and left
alone. Published through the normal approval, the relationship's history says the AI proposed it, with
the model, and who published it. It needs the send level that allows record values.

**Loading a workbook with the assistant.** Where the assistant is switched on, **Import** in a collection
opens the assistant first; "Import without the assistant…" opens the manual import as before. The person
chooses a file, adds a few words about it, or gives words alone ("relate the lab durations to the
15-minute slot"). One working session of the assistant then reads the file and the records it needs through
the same interface any program uses, with the rights the person has in that workspace and no more. It never
approves, publishes or activates. It builds the model in a model draft of the task's own (a new model, or
additions to the current one), checks every row of the file against the draft, and chooses for each sheet a
key that will find the same records in next month's file, from several columns together if no single
column does. It asks the person only what the data cannot answer.

The page then shows the proposal: two sentences on what it understood, one line per type the model adds or
changes, with its attributes and the records it would write, the check of every row, and the questions with
the answer assumed meanwhile. Under **Checks** it also warns of what it finds on its own: a type that
already holds records and that the model leaves out, and new records beside records of the same type
already held ("40 new Stops beside the 40 held. If this is an update, the rows did not find their
records."). The person can answer, say in words what to change, open the draft in the model editor and
edit it, or discard the proposal with its draft; the same session goes on, and reads the draft again in case
it was edited. If the engine cannot apply the proposal, the page says why and the person tells the assistant what to change. **Accept the model**
makes the session install one release (not yet activated) and load into a new change set, reviewed and
published as usual. When the session loads a file (0.13 AB) it reads the workbook itself, turns it into
the batch API's records and relationships (each new record with an ID of its own, each existing one named
by its ID, each item with the cells it comes from) and sends them to its draft's dry run. The engine
previews every item and the page shows **What the load does**: records new, existing records matched,
relationships new, items refused and rows read; a table per type (new, matched, changed, refused, the
types it is linked to) whose rows open to example records with their cells; the engine's finding of a
name that appears twice in one type once the load is in, with the parents; and, folded, which part of
the file goes where. **Accept and load to change set** then needs no assistant turn: the engine installs the model
(when it changes) and loads exactly those records and relationships into a new change set as one atomic
batch. If the data moved since the check and an item is refused, nothing is written, the task says which
records and cells, and the person can give the assistant other words. A draft edited after the check is
checked again first. A load made this way saves no import profile, so the next file of the layout goes to
the assistant again. A session that stopped can be tried again from where it was. A draft another
assistant task is using cannot be written by a second task, which makes a draft of its own. When a task ends,
a release its session installed that nothing uses is retired.

When the load is done the page says what the change set holds and, if a profile was saved, that the next
file of this layout loads without the assistant. The assistant saves that profile itself when every
sheet it loaded has a key; when it cannot, the page says why (for example "Not saved as a profile: sheet
“Prices” has no key, so a second load would create its rows again") and the load stands. A file that a
saved profile already reads as well as the engine's own matching does is proposed by the engine with no
assistant and no AI cost; a sheet the earlier file also had and the profile left out does not stop that, and
a new sheet goes to the assistant.

**Changing a workspace's model from words.** Where the assistant is switched on and the person holds Use AI
proposals, Model authoring and Model release in the workspace, its ⋯ menu offers **Change this model…** (not
for a retired workspace). The dialog names the workspace, asks what should change, and takes a workbook if
there is one. The same task then proposes the new model and says what happens to the records. Two ways, by
what moves. **A whole type becoming another** (a rename, a merge, into another application): the proposal
lists each type, what it becomes and how many records it holds, from the engine's own counts; accepting
installs the new model and moves nothing; **Preview the migration** opens the migration page with the
assistant's choices filled in, **Back to the proposal** returns, and one confirmation by someone holding Model
release moves every record with its ID, values, relationships and history. There is no change set to review,
and it goes live at that confirmation. **Part of a type** (a split by a value): the records change type in a
change set, and the task shows three steps one at a time: activate the release that has the new types beside
the old (nothing moves), review and publish the change set as usual with the workspace's approval rules, then
activate the release you accepted, which removes the emptied types once they hold no record. A person without
Model release is told who can do a step. A split of thousands of top-level records goes one record at a time,
so it is slow.

**A way on at every state.** A task is never left with only Back. A turn that failed or was stopped says why
(the task's own notes), and the page takes the person's words: the same assistant goes on from where it was,
or starts again if it never ran; **Try again as it was** goes on with no words, **Open the draft in the
editor** and **Discard this task** are there too. **Stop** ends the turn, not the task: a stopped correction
returns to the last proposal with a note (and a warning if the assistant had already changed the draft), a
stopped load discards the change set it was making and returns to the proposal that was accepted, and a turn
stopped before any proposal leaves a stopped task that takes words or Discard. A loaded change set that is
wrong takes words too: **Discard and load again** discards it (any edits made in it go; the page says so
first) and the same assistant loads again with them; **Discard the change set** ends the task. The
assistant's session stays until the change set is published or discarded, the migration confirmed, or the
task discarded or expired. A published task says so and offers **Change this model…** and **Ask about these
records…**, the same offers as the workspace menu. The check before a saved layout's load goes **Back to the
proposal** and takes words (the assistant then reads the file); a saved layout that no longer fits offers
**Read it with the assistant**; a migration the engine refuses is shown on the task with the words box; a request that changes only the model ends `loaded` with a migration of no type mappings (nothing moves until the person confirms it); a task
that expired or never existed says so and leads to the workspaces. An offer to start a task, and the Accept or
Load button, appear only for a person who holds Work in change sets (and the model groups for a model change);
a person who lost it is told who can load, with a link to copy.

The check says rows skipped for an empty key apart from rows refused, and says so when it ran before the
draft's last change, as it then does not cover the model as it stands.

A bar below the top bar follows the load from step to step: the file and words, the proposal, the
model change, the assistant's questions, the check, the load, and the change set's review and
publication. It says what to do now and offers the next action (open the model change in the
editor, answer the questions, accept, open the change set), and Stop while the assistant works or
loads, Tell the assistant after a failure or a stop, and Start again after a discard. It stays on the model editor and the change set opened from the task;
Close in the editor goes back to the task.

Limits:
- The assistant works through one task at a time; there is no free-text conversation after the
  design beyond answering its questions.
- A several-column key is something only an import profile can have; a batch upsert and a consumer match
  still use one attribute. A model cannot yet declare a combination unique, so only an import checks it.
- A change made only through batches, or a file with no key at all, cannot be repeated without the
  assistant.
- Values for empty fields follow in a later release. Plain-language summaries exist for a model change only (below); the account of what changed in history exists too (AO2), and notification digests (AO3).
- The assistant and the provider are set in the environment, not on the page.
- A question in words works on table lists only (not on mapping grids, trees or the Changes page, and no package is planned for them); it cannot ask for an order or for who changed a record, or compare with a value that is not a record's name (a list of more than 50 records is not read by the provider, so only exact or partial names answer there).
- **What changed in a period.** Where a provider is set and the person may browse a workspace and holds Use AI proposals there, the workspace's Activity opens with "What changed", and a record's History with the same section for the record. The person picks a period (the last 7 days on a workspace, the last 30 on a record, or dates) and presses Explain this period; nothing is sent before, and the line says what goes. The engine counts, over every change to live data in the period, the records created, changed, moved and deleted per type, the fields changed, the relationships, where the changes came from (a job, a publication with the people and the job that prepared it and who published it, or made directly), who made them, what happened to change sets, withdrawn publications and model activations. The provider words them in a few statements, each followed by numbers that lead to the facts it rests on; a note says it was written by AI and can be wrong. Names of records, people, change sets and files go to the provider only at send level `values`; the person's own lines always show them. A fact leads to the changes it counted (Show them narrows the Activity, or the record's timeline, in place), to a change set, or to a job; a job removed after its retention days has no link. A period with no change says so and sends nothing; when the provider fails the facts stand alone. Edits still sitting in an open change set are not counted, only that the set exists and what happened to it; a deleted record has no name. An assistant with Browse reads the same facts, without the words, through the `history_facts` tool (a workspace's or one record's, over a period); it calls no provider. Not available in German yet.
- **An account of a model change.** Where a provider is set and the person may activate releases and holds Use AI proposals in the workspace, the activation dialog and Apply show a section "What this change does". Nothing is sent until the person presses Explain this change; the line beside it says what goes: the model's changes and record counts, no record value. The engine writes the facts (each difference, each rule the workspace's data would break with its count, what the consumer APIs would notice, whether activation is refused, the workspace's records per touched type); the provider words them in short statements, each followed by numbers that lead to the facts it rests on. A note under says it was written by AI and can be wrong; it never says a change is safe. A statement with no source is dropped and counted; when the provider fails the facts stand alone with one sentence and Try again. The same facts asked again within the hour are answered without a second call. Limits: English only until the interface is translated; not on the migration page (which lists every conversion itself) or in the install dialog; an account is not kept beyond the hour or attached to a release; there is no follow-up question.
- Proposals for mapping targets have been tried only with a stand-in provider. The design was tried
  with Claude Sonnet on workbooks: an update of a known layout, a new model in an empty
  workspace, and a relationship from words alone.

Evidence: [AI contract](../API.md#ai-proposals-product-016), [OPERATIONS](../OPERATIONS.md#ai-proposals),
[provider](../../backend/app/engine/proposals/), [AI page](../../frontend/src/features/settings/AiPage.tsx),
[J48](../../backend/tests/journeys/test_j48_ai_proposals.py), [AP1 runner](../../frontend/e2e/ap1-ai.mjs), [J54](../../backend/tests/journeys/test_j54_ask_in_words.py), [AG4 runner](../../frontend/e2e/ag4-ask-in-words.mjs), [J55](../../backend/tests/journeys/test_j55_impact_summary.py), [AO1 runner](../../frontend/e2e/ao1-impact-summary.mjs), [J56](../../backend/tests/journeys/test_j56_history_account.py), [AO2 runner](../../frontend/e2e/ao2-what-changed.mjs), [J57](../../backend/tests/journeys/test_j57_digests.py), [AO3 runner](../../frontend/e2e/ao3-digests.mjs).

## F30 — Reach refiroo from an assistant

With agent access on, an assistant that speaks MCP connects to this instance's address. A person adds the address to their assistant and signs in on refiroo's own page, which says who asks and where it returns. A system's assistant uses an agent client, created under Settings › Connections › **Agent access**, where its access is set like any client's.

It reads, with Browse in a workspace: the model, records with their relationships and history, a mapping view's unmapped values, the workspace's changes, and each consumer API through a lookup tool of its own. A client holding only a consumer API's grant reads that API alone. Reads are of live data, except those naming a change set the assistant itself prepared (below); it cannot read an older publication.

Either way the assistant works within what its person or client may do, cut down to reading and preparing changes. It never approves or publishes.

A person stays signed in through an assistant for as long as it is used: it renews its sign-in on its own, also from several windows at once, and a window holding an earlier renewal does not end it. The **Sign-ins** group of **Agent access** shows the limits, by default 30 days without use and 90 days in all, beside the browser's, and a security administrator changes them there (1 to 365 days, the days in all not fewer than the days without use). A change applies to each sign-in's next renewal and to new sign-ins, and is recorded in the security events. Blocking the assistant, signing out everywhere, deactivating the person or changing their password still end its sign-ins at once.

With Work in change sets in a workspace, it prepares a change: it creates a change set, adds and changes records and relationships, sets or clears a field's value and removes a record or relationship in it (a removal is a change in the change set; a record with children only after the assistant has read what goes with it), reads the change set's validation, and submits it for approval ([plan, AG3](BASE_0_16_IMPLEMENTATION_PLAN.md#ag3-in-detail-planned-2026-10-31-approved-by-the-user-the-same-day-with-ag-d27-as-written)). It works only in change sets its own person or client created, never a colleague's, and it can read such a change set's rows and the model release it is pinned to, and why a person sent it back. It cannot remove or clear anything outside its own unsubmitted change set (AG5), withdraw a submission, discard a change set, batch, restructure the model, approve or publish. Change reaches live data only when a person approves it: they open the change set as usual, may edit it (which withdraws the submission) and publish, and under a second-person rule another person decides. A record's history says it was prepared by an assistant, with the name the assistant gave itself, and an entry made through an assistant answers `channel` `mcp` on the API. No screen filters by it and the Changes page does not mark it.

On the same page a security administrator sees how to connect, the agent clients, the assistants people sign in with, and each call with the names of its arguments. Blocking an assistant or deactivating a client stops it on its next call. A person sees their assistant among their sessions and can end it there.
