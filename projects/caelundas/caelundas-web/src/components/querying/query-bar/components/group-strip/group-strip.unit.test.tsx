import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import {
  DERIVED_FACETS,
  facet,
  facetValue,
} from "../../../../../../testing/calendar/calendar-builders";
import { renderWithSearch } from "../../../../../../testing/render-with-search";
import {
  INITIAL_TABLE_GROUPS,
  TableGroupsContext,
} from "../../../../layouts/table/components/table-groups-provider/table-groups-provider.constants";

import { GroupStrip } from "./group-strip";

import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../../hooks/layout/use-layout-parameters/layout-names.types";
import type { TableGroupsValue } from "../../../../layouts/table/components/table-groups-provider/table-groups-provider.types";
import type { StripFold } from "../query-strip-base/query-strip-base.types";

const FACETS = [
  facet({
    id: "type",
    name: "Type",
    values: [
      facetValue({
        count: 1,
        depth: 1,
        id: "aspect",
        name: "Aspect",
        path: "Aspect",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "major",
        name: "Major",
        path: "Aspect / Major",
      }),
    ],
  }),
  facet({
    id: "other",
    name: "Other",
    values: [
      facetValue({
        count: 1,
        depth: 1,
        id: "extra",
        name: "Extra",
        path: "Extra",
      }),
    ],
  }),
  ...DERIVED_FACETS,
];

const TYPE: EventGroupLevelInput = { field: "tag:type" };

async function renderStrip(
  grouping: EventGroupLevelInput[] = [],
  isDefaultGrouping = false,
  layout: LayoutName = "timeline",
): ReturnType<typeof renderWithSearch> {
  return renderWithSearch(
    <GroupStrip
      facets={FACETS}
      layout={layout}
    />,
    isDefaultGrouping ? {} : { group: grouping },
  );
}

describe(GroupStrip, () => {
  // The list scrolls its active item into view, which jsdom cannot do.
  beforeAll(() => {
    globalThis.HTMLElement.prototype.scrollIntoView = vi.fn<() => void>();
  });

  it("draws its button and chips as one strip, as the filter strip does", async () => {
    await renderStrip();

    const strip = screen.getByTestId("group-strip");

    expect(strip.querySelector("[data-attached]")).not.toBeNull();
    expect(strip.querySelector("[data-strip-item]")).not.toBeNull();
    expect(
      strip.querySelectorAll("[data-slot=filter-chip]").length,
    ).toBeGreaterThan(0);
  });

  it("applies its class name", async () => {
    await renderWithSearch(
      <GroupStrip
        className="group-strip"
        facets={FACETS}
        layout="timeline"
      />,
      { group: [] },
    );

    expect(screen.getByTestId("group-strip").className).toBe("group-strip");
  });

  it("draws one Tags chip while the link names no grouping", async () => {
    await renderStrip([], true);

    expect(screen.getByTestId("group-strip").textContent).toBe("GroupTags");
  });

  it.each(["month", "week", "day", "table", "timeline"] as const)(
    "draws the one Tags chip on the %s too",
    async (layout) => {
      await renderStrip([], true, layout);

      expect(screen.getByTestId("group-strip").textContent).toBe("GroupTags");
    },
  );

  it("cannot remove the Tags chip, so some grouping always stays", async () => {
    const { getSearch } = await renderStrip([], true);

    fireEvent.click(screen.getByRole("button", { name: "Tags options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    expect(
      screen
        .getByRole("menuitem", { name: "Remove" })
        .getAttribute("aria-disabled"),
    ).toBe("true");
    expect(getSearch().group).toBeUndefined();
  });

  it("draws one chip per level, in order, joined to the Group button", async () => {
    await renderStrip([TYPE]);

    const group = screen.getByTestId("group-strip");

    expect(group.textContent).toBe("GroupType");
  });

  it("labels a level that groups by a tag's children with the tag's own name", async () => {
    await renderStrip([{ field: "tag:type", parent: "aspect" }]);

    expect(screen.getByTestId("group-strip").textContent).toBe("GroupAspect");
    expect(screen.getByTitle("Type › Aspect")).toBeDefined();
  });

  it("opens a chip on the whole tree, and a branch's name only opens it", async () => {
    const { getSearch } = await renderStrip([TYPE]);

    fireEvent.click(screen.getByRole("button", { name: "Type" }));
    fireEvent.change(await screen.findByPlaceholderText("Group by..."), {
      target: { value: "Aspect" },
    });
    fireEvent.click(await screen.findByText("Aspect"));

    expect(getSearch().group).toStrictEqual([TYPE]);

    fireEvent.click(screen.getByRole("checkbox", { name: "Pick Aspect" }));

    // The level with no tags holds the whole root, so its box clears the tag.
    await waitFor(() => {
      expect(getSearch().group).toBeUndefined();
    });
  });

  it("takes a level out from its ellipsis menu", async () => {
    const { getSearch } = await renderStrip([TYPE]);

    fireEvent.click(screen.getByRole("button", { name: "Type options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    await waitFor(() => {
      expect(getSearch().group).toBeUndefined();
    });
  });

  it("moves a level left or right from its menu", async () => {
    const other: EventGroupLevelInput = { field: "tag:other" };
    const { getSearch } = await renderStrip([TYPE, other]);

    fireEvent.click(screen.getByRole("button", { name: "Type options" }));
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Move right" }),
    );

    await waitFor(() => {
      expect(getSearch().group).toStrictEqual([other, TYPE]);
    });
  });

  it("moves a level left from its menu", async () => {
    const other: EventGroupLevelInput = { field: "tag:other" };
    const { getSearch } = await renderStrip([TYPE, other]);

    fireEvent.click(screen.getByRole("button", { name: "Other options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Move left" }));

    await waitFor(() => {
      expect(getSearch().group).toStrictEqual([other, TYPE]);
    });
  });

  it("gives a groupable root its own box while its name only opens it", async () => {
    const { getSearch } = await renderStrip();

    fireEvent.click(screen.getByRole("button", { name: "Group" }));

    const name = await screen.findByText("Type");

    expect(name.closest("[data-slot=unselectable-label]")).toBeNull();
    expect(screen.getByRole("checkbox", { name: "Pick Type" })).toBeDefined();

    fireEvent.click(screen.getByText("Type"));

    expect(getSearch().group).toBeUndefined();
  });

  it("groups by a groupable root when its box is picked", async () => {
    const { getSearch } = await renderStrip([{ field: "day" }]);

    fireEvent.click(screen.getByRole("button", { name: "Group" }));
    fireEvent.click(await screen.findByRole("checkbox", { name: "Pick Type" }));

    await waitFor(() => {
      expect(getSearch().group).toStrictEqual([
        { field: "day" },
        { field: "tag:type", tags: ["type"] },
      ]);
    });
  });

  it("does not give a non-groupable root a checkbox", async () => {
    await renderWithSearch(
      <GroupStrip
        facets={[
          facet({
            ...FACETS[0],
            id: "type",
            isGroupable: false,
            name: "Type",
            values: FACETS[0]?.values ?? [],
          }),
          ...DERIVED_FACETS,
        ]}
        layout="timeline"
      />,
      { group: [{ field: "day" }] },
    );

    fireEvent.click(screen.getByRole("button", { name: "Group" }));

    await expect(screen.findByText("Type")).resolves.toBeDefined();
    expect(screen.queryByRole("checkbox", { name: "Pick Type" })).toBeNull();
  });

  it("replaces the default grouping when a root is picked", async () => {
    const { getSearch } = await renderStrip([], true);

    fireEvent.click(screen.getByRole("button", { name: "Group" }));
    fireEvent.click(await screen.findByRole("checkbox", { name: "Pick Type" }));

    await waitFor(() => {
      expect(getSearch().group).toStrictEqual([
        { field: "tag:type", tags: ["type"] },
      ]);
    });
  });

  it("keeps a root and a tag from that root when both are picked", async () => {
    const { getSearch } = await renderStrip([
      { field: "tag:type", tags: ["aspect"] },
    ]);

    fireEvent.click(screen.getByRole("button", { name: "Group" }));
    fireEvent.click(await screen.findByRole("checkbox", { name: "Pick Type" }));

    await waitFor(() => {
      expect(getSearch().group).toStrictEqual([
        { field: "tag:type", tags: ["type", "aspect"] },
      ]);
    });
  });

  it("gives a tag root a menu that groups by the tags beneath it", async () => {
    const { getSearch } = await renderStrip();

    fireEvent.click(screen.getByRole("button", { name: "Group" }));
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Group by tags beneath Type",
      }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", { name: "Group by leaves" }),
    );

    await waitFor(() => {
      expect(getSearch().group?.[0]?.field).toBe("tag:type");
    });
  });

  it("holds the tag roots under a Tag row, open from the start, with no box on it", async () => {
    await renderStrip([{ field: "day" }]);

    fireEvent.click(screen.getByRole("button", { name: "Group" }));

    const tag = await screen.findByText("Tag");

    expect(screen.getByText("Type")).toBeDefined();
    expect(
      tag
        .closest("[role=treeitem]")
        ?.querySelector("[data-slot=cascader-item-checkbox]"),
    ).toBeNull();
  });

  it.each(["month", "week", "day"] as const)(
    "draws in the %s view too, saying it colors events by the first group",
    async (layout) => {
      await renderWithSearch(
        <GroupStrip
          facets={FACETS}
          layout={layout}
        />,
        {
          group: [],
        },
      );

      expect(screen.queryByTestId("group-strip")).not.toBeNull();
      expect(
        screen.getAllByTitle("Colors events by the first group").length,
      ).toBeGreaterThan(0);
    },
  );

  it.each(["table", "timeline"] as const)(
    "puts Collapse all and Expand all in each chip's menu in the %s, as the groups allow",
    async (layout) => {
      const collapseAll = vi.fn();
      const expandAll = vi.fn();

      await renderWithSearch(
        <TableGroupsContext
          value={{
            canCollapse: () => true,
            canExpand: () => true,
            collapseAll,
            dispatch: () => {},
            expandAll,
            provided: true,
            state: INITIAL_TABLE_GROUPS,
          }}
        >
          <GroupStrip
            facets={FACETS}
            layout={layout}
          />
        </TableGroupsContext>,
        { group: [TYPE] },
      );
      fireEvent.click(screen.getByRole("button", { name: "Type options" }));
      fireEvent.click(
        await screen.findByRole("menuitem", { name: "Collapse all" }),
      );

      expect(collapseAll).toHaveBeenCalledWith([0], undefined);

      fireEvent.click(screen.getByRole("button", { name: "Type options" }));
      fireEvent.click(
        await screen.findByRole("menuitem", { name: "Expand all" }),
      );

      expect(expandAll).toHaveBeenCalledWith([0], undefined);
    },
  );

  it("reads the Charts' open groups as none until one is toggled, so its chips offer only Expand all", async () => {
    await renderWithSearch(
      <TableGroupsContext
        value={{
          // The state holds the table's lazy first path, which the chart does not draw.
          canCollapse: (_levels, base) => (base ?? new Set(["a"])).size > 0,
          canExpand: () => true,
          collapseAll: () => {},
          dispatch: () => {},
          expandAll: () => {},
          provided: true,
          state: { ...INITIAL_TABLE_GROUPS, expanded: new Set(["a"]) },
        }}
      >
        <GroupStrip
          facets={FACETS}
          layout="charts"
        />
      </TableGroupsContext>,
      { group: [TYPE] },
    );
    fireEvent.click(screen.getByRole("button", { name: "Type options" }));

    await screen.findByRole("menuitem", { name: "Expand all" });

    expect(screen.queryByRole("menuitem", { name: "Collapse all" })).toBeNull();
  });

  it("lists the groups opened by name after the levels, closing one from its chip", async () => {
    const dispatch = vi.fn();

    await renderWithSearch(
      <TableGroupsContext
        value={{
          canCollapse: () => false,
          canExpand: () => false,
          collapseAll: () => {},
          dispatch,
          expandAll: () => {},
          provided: true,
          state: {
            ...INITIAL_TABLE_GROUPS,
            groupIds: ["/0:alpha"],
            picked: [{ color: "red", id: "/0:alpha", label: "Alpha" }],
          },
        }}
      >
        <GroupStrip
          facets={FACETS}
          layout="charts"
        />
      </TableGroupsContext>,
      { group: [TYPE] },
    );

    expect(screen.getByText("Alpha")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Alpha options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    expect(dispatch).toHaveBeenCalledWith({ id: "/0:alpha", type: "toggle" });
  });

  it("leaves them out of the menu when no groups are registered", async () => {
    await renderStrip([TYPE]);
    fireEvent.click(screen.getByRole("button", { name: "Type options" }));

    await screen.findByRole("menuitem", { name: "Remove" });

    expect(screen.queryByRole("menuitem", { name: "Collapse all" })).toBeNull();
  });

  describe("folding", () => {
    const YEAR: EventGroupLevelInput = { field: "year" };

    async function renderFolded(
      isFolded: boolean,
      grouping: EventGroupLevelInput[] = [TYPE, YEAR],
      isDefaultGrouping = false,
    ): Promise<StripFold> {
      const fold: StripFold = {
        isFolded,
        onFold: vi.fn<() => void>(),
        onUnfold: vi.fn<() => void>(),
      };

      await renderWithSearch(
        <GroupStrip
          facets={FACETS}
          fold={fold}
          layout="timeline"
        />,
        isDefaultGrouping ? {} : { group: grouping },
      );

      return fold;
    }

    it("shows the Group button and a count of its chips, and unfolds when it is pressed", async () => {
      const fold = await renderFolded(true);
      const strip = screen.getByTestId("group-strip");

      expect(strip.querySelectorAll("button")).toHaveLength(2);
      expect(screen.queryByRole("button", { name: "Type options" })).toBeNull();

      const count = screen.getByRole("button", { name: /2 Facets/u });

      expect(count.title).toBe("Type, Start / Year");

      fireEvent.click(count);

      expect(fold.onUnfold).toHaveBeenCalledTimes(1);
    });

    it("counts the one Tags chip of the default grouping, and the groups picked in the layout", async () => {
      await renderFolded(true, [], true);

      expect(screen.getByRole("button", { name: /1 Facet,/u }).title).toBe(
        "Tags",
      );
    });

    it("counts the groups picked in the layout among the chips", async () => {
      await renderWithSearch(
        <TableGroupsContext
          value={{
            canCollapse: () => false,
            canExpand: () => false,
            collapseAll: () => {},
            dispatch: vi.fn<TableGroupsValue["dispatch"]>(),
            expandAll: () => {},
            provided: true,
            state: {
              ...INITIAL_TABLE_GROUPS,
              groupIds: ["/0:alpha"],
              picked: [{ color: "red", id: "/0:alpha", label: "Alpha" }],
            },
          }}
        >
          <GroupStrip
            facets={FACETS}
            fold={{
              isFolded: true,
              onFold: () => {},
              onUnfold: () => {},
            }}
            layout="charts"
          />
        </TableGroupsContext>,
        { group: [TYPE] },
      );

      expect(screen.getByRole("button", { name: /2 Facets/u }).title).toBe(
        "Type, Alpha",
      );
    });

    it("folds from a chip's menu while it is unfolded", async () => {
      const fold = await renderFolded(false);

      expect(screen.queryByTestId("strip-fold-button")).toBeNull();

      fireEvent.click(
        screen.getByRole("button", { name: "Start / Year options" }),
      );
      fireEvent.click(await screen.findByRole("menuitem", { name: "Fold" }));

      expect(fold.onFold).toHaveBeenCalledTimes(1);
    });

    it("never folds without a fold", async () => {
      await renderStrip([TYPE, YEAR]);

      expect(screen.queryByTestId("strip-fold-button")).toBeNull();
    });
  });
});
