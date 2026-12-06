import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/api/client";
import { codelistObject, domainObject, testModel } from "@/test/fixtures";
import * as workspaceContext from "@/state/WorkspaceDataContext";
import type { EngineModel, RelationsPanelDefinition, ChangeSet } from "@/types";
import { unfoldPanelTool } from "@/test/panelTools";
import { ToastProvider } from "@/ui/Toast";
import { RelationsPanel } from "@/features/objects/panels/RelationsPanel";

vi.mock("@/api/client", () => ({
  api: {
    relations: vi.fn(),
    deleteRelation: vi.fn(),
    createRelation: vi.fn(),
    objects: vi.fn(),
    replaceMapping: vi.fn(),
  },
}));

const panel: RelationsPanelDefinition = {
  key: "relations",
  title: "Relations",
  type: "relations",
  region: "main",
  order: 1,
  visible: true,
  config: { relationTypeKeys: ["domain-contains-codelist"], direction: "outgoing", columns: ["name"] },
};

describe("RelationsPanel", () => {
  beforeEach(() =>
    vi.mocked(api.relations).mockResolvedValue({
      items: [
        {
          direction: "outgoing",
          relation: {
            id: "relation",
            relationTypeKey: "domain-contains-codelist",
            fromObjectId: domainObject.id,
            toObjectId: codelistObject.id,
            attributes: {},
            version: 1,
          },
          object: codelistObject,
        },
      ],
      nextCursor: null,
    }),
  );

  // UA4 revision: the relationship table is drawn by ui/DataTable, keyed by relationship.
  it("lists one record on two rows when two relationships reach it, and sizes its columns", async () => {
    const reach = (id: string, direction: "outgoing" | "incoming") => ({
      direction,
      relation: {
        id,
        relationTypeKey: "domain-contains-codelist",
        fromObjectId: domainObject.id,
        toObjectId: codelistObject.id,
        attributes: {},
        version: 1,
      },
      object: codelistObject,
    });
    vi.mocked(api.relations).mockResolvedValue({
      items: [reach("first", "outgoing"), reach("second", "incoming")],
      nextCursor: null,
    });
    render(
      <RelationsPanel
        model={testModel}
        object={domainObject}
        panel={{ ...panel, config: { ...panel.config, direction: "both" } }}
        onOpen={vi.fn()}
      />,
    );
    expect(await screen.findAllByRole("button", { name: codelistObject.name })).toHaveLength(2);
    expect(screen.getByText("Contains")).toBeInTheDocument();
    expect(screen.getByText("Belongs to")).toBeInTheDocument();
    const rows = screen.getAllByRole("row").filter((row) => row.getAttribute("data-row-key"));
    expect(rows.map((row) => row.getAttribute("data-row-key"))).toEqual(["first", "second"]);
    expect(screen.getByRole("separator", { name: "Resize Name column" })).toBeInTheDocument();
    expect(screen.getByRole("separator", { name: "Resize Relationship column" })).toBeInTheDocument();
    // Two rows are few: search, Display and Sort fold behind one menu, each still reachable (0.17 UX1).
    expect(screen.queryByRole("button", { name: "Display" })).not.toBeInTheDocument();
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    await unfoldPanelTool("Display");
    expect(screen.getByRole("button", { name: "Display" })).toBeInTheDocument();
  });

  it("shows direction-correct labels and protects managed containment rows", async () => {
    render(<RelationsPanel model={testModel} object={domainObject} panel={panel} onOpen={vi.fn()} />);
    expect(await screen.findByText("Contains")).toBeInTheDocument();
    // UA8 (U-D19): a lock whose accessible text gives the reason; no Delete on a containment row.
    expect(screen.getByText("Managed through Parent")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Delete / })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Add relationship/ })).not.toBeInTheDocument();
  });

  it("shows the attributes of the relationships as columns after the record's own, listed in the chooser (0.13 RV)", async () => {
    const model = structuredClone(testModel);
    model.attributeTypes.push(
      { key: "weight", name: "Weight", valueType: "integer", features: {}, validation: {}, ui: {} },
      { key: "remark", name: "Remark", valueType: "text", features: {}, validation: {}, ui: {} },
    );
    model.relationTypes.push({
      key: "domain-cites-codelist",
      reverseKey: "codelist-cited-by-domain",
      name: "Cites",
      reverseName: "Cited by",
      isOriented: true,
      features: {},
    });
    model.objectTypeRelations[0].attributeTypeKeys = ["weight"];
    model.objectTypeRelations.push({
      relationTypeKey: "domain-cites-codelist",
      fromObjectTypeKey: "domain",
      toObjectTypeKey: "codelist",
      cardinality: "many-to-many",
      attributeTypeKeys: ["remark"],
    });
    const relation = (id: string, key: string, attributes: Record<string, unknown>) => ({
      direction: "outgoing" as const,
      relation: {
        id,
        relationTypeKey: key,
        fromObjectId: domainObject.id,
        toObjectId: codelistObject.id,
        attributes,
        version: 1,
      },
      object: codelistObject,
    });
    vi.mocked(api.relations).mockResolvedValue({
      items: [
        relation("a", "domain-contains-codelist", { weight: 3 }),
        relation("b", "domain-cites-codelist", { remark: "see also" }),
      ],
      nextCursor: null,
    });
    render(
      <RelationsPanel
        model={model}
        object={domainObject}
        panel={{
          ...panel,
          config: { ...panel.config, relationTypeKeys: ["domain-contains-codelist", "domain-cites-codelist"] },
        }}
        onOpen={vi.fn()}
      />,
    );
    const headers = (await screen.findAllByRole("columnheader")).map((header) => header.textContent?.trim());
    expect(headers.slice(0, 4)).toEqual(["Relationship", "Name", "Weight", "Remark"]);
    const [first, second] = screen.getAllByRole("row").filter((row) => row.getAttribute("data-row-key"));
    expect(within(first).getByText("3")).toBeInTheDocument();
    expect(within(first).queryByText("see also")).toBeNull();
    expect(within(second).getByText("see also")).toBeInTheDocument();
    // No sorting by these columns.
    expect(screen.queryByRole("button", { name: /^Weight/ })).toBeNull();
    await unfoldPanelTool("Display");
    fireEvent.click(screen.getByRole("button", { name: "Display" }));
    const group = screen.getByRole("group", { name: "Attributes of the relationship" });
    expect(
      within(group)
        .getAllByRole("checkbox")
        .map((box) => (box as HTMLInputElement).labels?.[0].textContent),
    ).toEqual(["Weight", "Remark"]);
    fireEvent.click(within(group).getByRole("checkbox", { name: "Weight" }));
    expect(screen.queryByRole("columnheader", { name: /^Weight/ })).toBeNull();
  });

  it("can hide a redundant relationship label and show a configured ancestor", async () => {
    render(
      <RelationsPanel
        model={testModel}
        object={domainObject}
        panel={{
          ...panel,
          config: {
            ...panel.config,
            columns: ["ancestor:domain", "name"],
            showRelationshipColumn: false,
          },
        }}
        onOpen={vi.fn()}
      />,
    );

    expect(await screen.findByText("Means of transport")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: /^Domain/ })).toBeInTheDocument();
    expect(screen.getByText("Connections")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Means of transport" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Connections" })).not.toBeInTheDocument();
    expect(screen.queryByRole("columnheader", { name: /^Relationship/ })).not.toBeInTheDocument();
    expect(screen.queryByText("Contains")).not.toBeInTheDocument();
  });

  it("offers dependent object creation for a required outgoing relation", async () => {
    vi.mocked(api.relations).mockResolvedValue({ items: [], nextCursor: null });
    const translationType = {
      ...testModel.objectTypes[0],
      key: "translation",
      name: "Translation",
      pluralName: "Translations",
      features: { rootCreatable: false },
    };
    const model = {
      ...testModel,
      objectTypes: [...testModel.objectTypes, translationType],
      relationTypes: [
        ...testModel.relationTypes,
        {
          key: "object-has-translation",
          reverseKey: "translation-translates-object",
          name: "Has translation",
          reverseName: "Translates object",
          isOriented: true,
          features: {},
        },
      ],
      objectTypeRelations: [
        ...testModel.objectTypeRelations,
        {
          relationTypeKey: "object-has-translation",
          fromObjectTypeKey: "domain",
          toObjectTypeKey: "translation",
          cardinality: "one-to-many" as const,
          required: true,
        },
      ],
      applications: [
        testModel.applications[0],
        { ...testModel.applications[0], key: "translations", objectTypeKeys: ["translation"] },
      ],
    };
    const translationPanel: RelationsPanelDefinition = {
      ...panel,
      config: {
        relationTypeKeys: ["object-has-translation"],
        direction: "outgoing",
        columns: ["name"],
      },
    };

    render(<RelationsPanel model={model} object={domainObject} panel={translationPanel} onOpen={vi.fn()} />);

    expect(await screen.findByRole("button", { name: "Add Translation" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add relationship" })).not.toBeInTheDocument();
  });

  it("scrolls on to another relation page without replacing the first", async () => {
    vi.mocked(api.relations)
      .mockResolvedValueOnce({
        items: [
          {
            direction: "outgoing",
            relation: {
              id: "relation-1",
              relationTypeKey: "domain-contains-codelist",
              fromObjectId: domainObject.id,
              toObjectId: codelistObject.id,
              attributes: {},
              version: 1,
            },
            object: codelistObject,
          },
        ],
        nextCursor: "next",
      })
      .mockResolvedValueOnce({
        items: [
          {
            direction: "outgoing",
            relation: {
              id: "relation-2",
              relationTypeKey: "domain-contains-codelist",
              fromObjectId: domainObject.id,
              toObjectId: "other",
              attributes: {},
              version: 1,
            },
            object: { ...codelistObject, id: "other", name: "Procedures" },
          },
        ],
        nextCursor: null,
      });
    render(<RelationsPanel model={testModel} object={domainObject} panel={panel} onOpen={vi.fn()} />);
    fireEvent.keyDown(await screen.findByRole("button", { name: "Means of transport" }), { key: "ArrowDown" });
    expect(await screen.findByText("Procedures")).toBeInTheDocument();
    expect(screen.getByText("Means of transport")).toBeInTheDocument();
    await waitFor(() =>
      expect(api.relations).toHaveBeenLastCalledWith(domainObject.id, {
        workspaceKey: "default",
        direction: "outgoing",
        relationTypeKey: "domain-contains-codelist",
        search: "",
        sort: "name",
        cursor: "next",
        pageSize: 50,
      }),
    );
  });

  it("retries the same relation cursor after an edge failure", async () => {
    const first = {
      direction: "outgoing" as const,
      relation: {
        id: "relation-1",
        relationTypeKey: "domain-contains-codelist",
        fromObjectId: domainObject.id,
        toObjectId: codelistObject.id,
        attributes: {},
        version: 1,
      },
      object: codelistObject,
    };
    vi.mocked(api.relations)
      .mockResolvedValueOnce({ items: [first], nextCursor: "next" })
      .mockRejectedValueOnce(new Error("Relation page unavailable"))
      .mockResolvedValueOnce({
        items: [
          {
            ...first,
            relation: { ...first.relation, id: "relation-2" },
            object: { ...codelistObject, id: "other", name: "Procedures" },
          },
        ],
        nextCursor: null,
      });
    render(<RelationsPanel model={testModel} object={domainObject} panel={panel} onOpen={vi.fn()} />);
    fireEvent.keyDown(await screen.findByRole("button", { name: "Means of transport" }), { key: "ArrowDown" });
    fireEvent.click(await screen.findByRole("button", { name: "Retry" }));
    expect(await screen.findByText("Procedures")).toBeInTheDocument();
    expect(api.relations).toHaveBeenLastCalledWith(domainObject.id, {
      workspaceKey: "default",
      direction: "outgoing",
      relationTypeKey: "domain-contains-codelist",
      search: "",
      sort: "name",
      cursor: "next",
      pageSize: 50,
    });
  });

  it("removes a relationship at once and Undo creates it again", async () => {
    const model = {
      ...testModel,
      objectTypes: testModel.objectTypes.map((item) =>
        item.key === "codelist" ? { ...item, behavior: { parentRelationTypeKeys: [] } } : item,
      ),
    };
    vi.mocked(api.deleteRelation).mockResolvedValueOnce();
    vi.mocked(api.createRelation).mockResolvedValueOnce({} as never);

    render(
      <ToastProvider>
        <RelationsPanel model={model} object={domainObject} panel={panel} onOpen={vi.fn()} />
      </ToastProvider>,
    );
    fireEvent.click(await screen.findByRole("button", { name: `Remove Contains: ${codelistObject.name}` }));
    expect(await screen.findByText(`Contains: ${codelistObject.name} removed`)).toBeInTheDocument();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(api.deleteRelation).toHaveBeenCalledWith("relation", 1);

    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    await waitFor(() =>
      expect(api.createRelation).toHaveBeenCalledWith({
        relationTypeKey: "domain-contains-codelist",
        fromObjectId: domainObject.id,
        toObjectId: codelistObject.id,
        attributes: {},
      }),
    );
  });

  describe("sorting (S4R3)", () => {
    const sorted: RelationsPanelDefinition = {
      ...panel,
      config: { ...panel.config, columns: ["name", "code"], sortFields: ["code", "name"], defaultSort: "-code" },
    };
    const lastSort = () => vi.mocked(api.relations).mock.lastCall?.[1]?.sort;
    beforeEach(() => vi.restoreAllMocks());

    it("sorts every data column and the relationship label without configuration", async () => {
      render(
        <RelationsPanel
          model={testModel}
          object={domainObject}
          panel={{ ...panel, config: { ...panel.config, columns: ["name", "code", "active", "path"] } }}
          onOpen={vi.fn()}
        />,
      );
      await screen.findByText("Means of transport");
      expect(lastSort()).toBe("name");
      expect(screen.getByRole("columnheader", { name: /Name/ })).toHaveAttribute("aria-sort", "ascending");
      // Active is not flagged sortable in the model, yet as a data column it sorts.
      fireEvent.click(screen.getByRole("button", { name: "Active" }));
      await waitFor(() => expect(lastSort()).toBe("active"));
      fireEvent.click(screen.getByRole("button", { name: "Relationship" }));
      await waitFor(() => expect(lastSort()).toBe("relationship"));
      // The computed path is the one column the server cannot order.
      expect(within(screen.getByRole("columnheader", { name: /^Path/ })).queryByRole("button")).toBeNull();
      expect(screen.queryByRole("combobox", { name: "Sort" })).not.toBeInTheDocument();
      await unfoldPanelTool("Sort");
      expect(screen.getByRole("button", { name: "Sort: Relationship, ascending" })).toBeInTheDocument();
    });

    it("sorts by the panel's declared default and toggles from the shared headers", async () => {
      render(<RelationsPanel model={testModel} object={domainObject} panel={sorted} onOpen={vi.fn()} />);
      await screen.findByText("Means of transport");
      expect(lastSort()).toBe("-code");
      expect(screen.getByRole("columnheader", { name: /Code/ })).toHaveAttribute("aria-sort", "descending");
      fireEvent.click(screen.getByRole("button", { name: "Code, sorted descending" }));
      await waitFor(() => expect(lastSort()).toBe("code"));
      fireEvent.click(screen.getByRole("button", { name: "Name" }));
      await waitFor(() => expect(lastSort()).toBe("name"));
      expect(screen.getByText("Sorted by Name, ascending")).toHaveAttribute("role", "status");
      // The same menu is present on every list with sort fields.
      await unfoldPanelTool("Sort");
      expect(screen.getByRole("button", { name: "Sort: Name, ascending" })).toBeInTheDocument();
    });

    it("offers declared fields without a column in the sort menu", async () => {
      render(
        <RelationsPanel
          model={testModel}
          object={domainObject}
          panel={{ ...sorted, config: { ...sorted.config, columns: ["name"] } }}
          onOpen={vi.fn()}
        />,
      );
      await screen.findByText("Means of transport");
      await unfoldPanelTool("Sort");
      fireEvent.click(screen.getByRole("button", { name: "Sort: Code, descending" }));
      fireEvent.click(await screen.findByRole("menuitemradio", { name: "Ascending" }));
      await waitFor(() => expect(lastSort()).toBe("code"));
    });

    it("drops live-only timestamps from the declared fields in a change set", async () => {
      vi.spyOn(workspaceContext, "useWorkspaceData").mockReturnValue({
        api,
        warning: "",
        changeSet: { id: "d1" } as ChangeSet,
      });
      render(
        <RelationsPanel
          model={testModel}
          object={domainObject}
          panel={{
            ...sorted,
            config: {
              ...sorted.config,
              columns: ["name", "updatedAt"],
              sortFields: ["updatedAt", "name"],
              defaultSort: "-updatedAt",
            },
          }}
          onOpen={vi.fn()}
        />,
      );
      await screen.findByText("Means of transport");
      expect(lastSort()).toBe("name");
      expect(within(screen.getByRole("columnheader", { name: /^Updated/ })).queryByRole("button")).toBeNull();
      expect(screen.getByRole("columnheader", { name: /Name/ })).toHaveAttribute("aria-sort", "ascending");
    });
  });

  describe("where the record holds one of a kind (0.9 K3a, D139)", () => {
    // The test model with `domain` → `codelist` many-to-one: a domain holds one, a codelist serves many.
    const model: EngineModel = {
      ...testModel,
      relationTypes: [
        ...testModel.relationTypes,
        {
          key: "grades",
          name: "Graded by",
          reverseName: "Grades",
          features: {},
        } as EngineModel["relationTypes"][number],
      ],
      objectTypeRelations: [
        ...testModel.objectTypeRelations,
        {
          relationTypeKey: "grades",
          fromObjectTypeKey: "domain",
          toObjectTypeKey: "codelist",
          cardinality: "many-to-one",
        },
      ],
    };
    const graded = { ...panel, config: { ...panel.config, relationTypeKeys: ["grades"] } };
    const other = { ...codelistObject, id: "other-codelist", name: "Other list" };
    const held = (version: number) => ({
      direction: "outgoing" as const,
      relation: {
        id: "held",
        relationTypeKey: "grades",
        fromObjectId: domainObject.id,
        toObjectId: codelistObject.id,
        attributes: {},
        version,
      },
      object: codelistObject,
    });
    const set = {
      relationTypeKey: "grades",
      fromObjectTypeKey: "domain",
      toObjectTypeKey: "codelist",
      direction: "outgoing" as const,
      relationSetVersion: 7,
    };

    it("offers Set while it holds none, and no Add", async () => {
      vi.mocked(api.relations).mockResolvedValue({ items: [], nextCursor: null, relationSets: [set] });
      vi.mocked(api.objects).mockResolvedValue({ items: [other], nextCursor: null });
      render(<RelationsPanel model={model} object={domainObject} panel={graded} onOpen={vi.fn()} />);
      fireEvent.click(await screen.findByRole("button", { name: "Set relationship" }));
      expect(screen.queryByRole("button", { name: "Add relationship" })).toBeNull();
      expect(within(screen.getByRole("dialog")).getByRole("button", { name: "Set" })).toBeInTheDocument();
    });

    async function changeTo(name: string, meanwhile: () => void = () => undefined) {
      vi.mocked(api.objects).mockResolvedValue({ items: [other], nextCursor: null });
      render(<RelationsPanel model={model} object={domainObject} panel={graded} onOpen={vi.fn()} />);
      fireEvent.click(await screen.findByRole("button", { name: `Change Graded by: ${codelistObject.name}` }));
      const dialog = screen.getByRole("dialog");
      expect(within(dialog).getByText(codelistObject.name)).toBeInTheDocument();
      fireEvent.click(await within(dialog).findByRole("option", { name: new RegExp(name) }));
      meanwhile();
      fireEvent.click(within(dialog).getByRole("button", { name: "Change" }));
      return dialog;
    }

    it("offers Change on the one it holds, and replaces it claiming the set as read", async () => {
      vi.mocked(api.relations).mockResolvedValue({ items: [held(2)], nextCursor: null, relationSets: [set] });
      vi.mocked(api.replaceMapping).mockResolvedValue({
        sourceObjectId: domainObject.id,
        mappingVersion: 8,
        state: "mapped",
        relationId: "new",
        changeSetVersion: null,
      });
      await changeTo("Other list");
      await waitFor(() =>
        expect(api.replaceMapping).toHaveBeenCalledWith(domainObject.workspaceKey, {
          relationTypeKey: "grades",
          fromObjectTypeKey: "domain",
          toObjectTypeKey: "codelist",
          direction: "outgoing",
          sourceObjectId: domainObject.id,
          targetObjectId: other.id,
          expectedMappingVersion: 7,
        }),
      );
      expect(screen.queryByRole("button", { name: "Set relationship" })).toBeNull();
      expect(screen.queryByRole("button", { name: "Add relationship" })).toBeNull();
    });

    // UA8 (U-D15): the row's actions are icon buttons, each named for the record and with a tooltip.
    it("offers a row's actions as icon buttons named for the record", async () => {
      const valued: EngineModel = {
        ...model,
        objectTypeRelations: model.objectTypeRelations.map((item) =>
          item.relationTypeKey === "grades" ? { ...item, attributeTypeKeys: ["code"] } : item,
        ),
      };
      vi.mocked(api.relations).mockResolvedValue({ items: [held(2)], nextCursor: null, relationSets: [set] });
      render(<RelationsPanel model={valued} object={domainObject} panel={graded} onOpen={vi.fn()} />);
      const name = codelistObject.name;
      const change = await screen.findByRole("button", { name: `Change Graded by: ${name}` });
      const edit = screen.getByRole("button", { name: `Edit values of Graded by: ${name}` });
      const remove = screen.getByRole("button", { name: `Remove Graded by: ${name}` });
      expect([change, edit, remove].map((button) => button.getAttribute("title"))).toEqual([
        "Change to another record",
        "Edit values",
        "Remove relationship",
      ]);
      expect([change, edit, remove].every((button) => !button.textContent?.trim())).toBe(true);
      fireEvent.click(edit);
      expect(within(screen.getByRole("dialog")).getByText("Edit relationship")).toBeInTheDocument();
    });

    it("refuses Change when the record no longer holds what the row showed", async () => {
      vi.mocked(api.replaceMapping).mockClear();
      let version = 2;
      vi.mocked(api.relations).mockImplementation(async () => ({
        items: [held(version)],
        nextCursor: null,
        relationSets: [set],
      }));
      // Someone else edits the relationship after the list was read.
      const dialog = await changeTo("Other list", () => (version = 3));
      expect(await within(dialog).findByText(/changed after the list was read/)).toBeInTheDocument();
      expect(api.replaceMapping).not.toHaveBeenCalled();
    });
  });
});

describe("a relationship the record does not meet its own end of (0.9 K7, D172)", () => {
  const model: EngineModel = {
    ...testModel,
    relationTypes: [
      ...testModel.relationTypes,
      {
        key: "domain-cites-codelist",
        reverseKey: "codelist-cited-by-domain",
        name: "Cites",
        reverseName: "Cited by",
        isOriented: true,
        features: {},
      },
    ],
    objectTypeRelations: [
      ...testModel.objectTypeRelations,
      {
        relationTypeKey: "domain-cites-codelist",
        fromObjectTypeKey: "domain",
        toObjectTypeKey: "codelist",
        cardinality: "many-to-many",
        candidates: { from: [{ field: "name", op: "startsWith", value: "Res" }] },
      },
    ],
  };
  const citing: RelationsPanelDefinition = {
    ...panel,
    config: { relationTypeKeys: ["domain-cites-codelist"], direction: "outgoing", columns: ["name"] },
  };
  beforeEach(() => vi.mocked(api.relations).mockResolvedValue({ items: [], nextCursor: null }));

  it("offers no Add and says why, asking whether the record is a candidate from the other end", async () => {
    vi.mocked(api.objects).mockResolvedValue({ items: [], nextCursor: null });
    render(<RelationsPanel model={model} object={domainObject} panel={citing} onOpen={vi.fn()} />);
    const hint = await screen.findByRole("button", { name: `About ${citing.title}` });
    expect(screen.queryByText(/can have this relationship/)).toBeNull();
    fireEvent.click(hint);
    const value = await screen.findByText("“Res”");
    expect(value.tagName).toBe("STRONG");
    expect(value.parentElement).toHaveTextContent(
      "Only domains whose name starts with “Res” can have this relationship.",
    );
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(1);
    expect(screen.queryByRole("button", { name: "Add relationship" })).toBeNull();
    expect(api.objects).toHaveBeenCalledWith(
      "domain",
      expect.objectContaining({
        candidateFor: "codelist-cited-by-domain",
        anchorTypeKey: "codelist",
        filters: [{ field: "id", operator: "eq", value: domainObject.id }],
      }),
    );
  });

  it("offers Add when the record meets it", async () => {
    vi.mocked(api.objects).mockResolvedValue({ items: [domainObject], nextCursor: null });
    render(<RelationsPanel model={model} object={domainObject} panel={citing} onOpen={vi.fn()} />);
    expect(await screen.findByRole("button", { name: "Add relationship" })).toBeInTheDocument();
    expect(screen.queryByText(/can have this relationship/)).toBeNull();
    expect(screen.queryByRole("button", { name: /^About / })).toBeNull();
  });

  it("offers no Change on a held relationship the record does not meet its own end of, and offers it when it does", async () => {
    const single: EngineModel = {
      ...model,
      objectTypeRelations: model.objectTypeRelations.map((allowed) =>
        allowed.relationTypeKey === "domain-cites-codelist" ? { ...allowed, cardinality: "many-to-one" } : allowed,
      ),
    };
    vi.mocked(api.relations).mockResolvedValue({
      items: [
        {
          direction: "outgoing",
          relation: {
            id: "held",
            relationTypeKey: "domain-cites-codelist",
            fromObjectId: domainObject.id,
            toObjectId: codelistObject.id,
            attributes: {},
            version: 1,
          },
          object: codelistObject,
        },
      ],
      nextCursor: null,
      relationSets: [
        {
          relationTypeKey: "domain-cites-codelist",
          fromObjectTypeKey: "domain",
          toObjectTypeKey: "codelist",
          direction: "outgoing",
          relationSetVersion: 7,
        },
      ],
    });
    vi.mocked(api.objects).mockResolvedValue({ items: [], nextCursor: null });
    const refused = render(<RelationsPanel model={single} object={domainObject} panel={citing} onOpen={vi.fn()} />);
    expect(await screen.findByText(codelistObject.name)).toBeInTheDocument();
    await waitFor(() => expect(api.objects).toHaveBeenCalled());
    await waitFor(() => expect(screen.queryByRole("button", { name: /^Change / })).toBeNull());
    refused.unmount();
    vi.mocked(api.objects).mockResolvedValue({ items: [domainObject], nextCursor: null });
    render(<RelationsPanel model={single} object={domainObject} panel={citing} onOpen={vi.fn()} />);
    expect(await screen.findByRole("button", { name: /^Change / })).toBeInTheDocument();
  });
});
