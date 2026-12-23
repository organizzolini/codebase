import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  DERIVED_FACETS,
  facet,
  facetValue,
} from "../../../../../testing/calendar/calendar-builders";
import {
  createSearchWrapper,
  renderWithSearch,
} from "../../../../../testing/render-with-search";
import {
  INITIAL_LAYOUT_GROUPS,
  LayoutGroupsContext,
} from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.constants";
import { LAYOUT_NAMES } from "../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.constants";

import { GroupStrip } from "./group-strip";

import type { EventGroupLevelInput } from "../../../calendar-frame/events-api.types";
import type { LayoutGroupsValue } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";
import type { LayoutName } from "../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { StripFold } from "../query-strip/query-strip.types";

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
        names: ["Aspect"],
        path: "aspect",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "major",
        name: "Major",
        names: ["Aspect", "Major"],
        path: "aspect_major",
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
        names: ["Extra"],
        path: "extra",
      }),
    ],
  }),
  ...DERIVED_FACETS,
];

const TYPE: EventGroupLevelInput = { field: "tag:type" };

/**
 * The names of the strip's buttons, joined: the opener, then each facet.
 */
function readButtonNames(): string {
  return within(screen.getByTestId("group-strip"))
    .getAllByRole("button")
    .map((button) => button.textContent)
    .join("");
}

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

  afterAll(() => {
    Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
  });

  it("draws its button and facets as one strip, as the filter strip does", async () => {
    await renderStrip();

    const strip = screen.getByRole("group", { name: "Group" });

    expect(strip.querySelector("[data-attached]")).not.toBeNull();
    expect(strip.querySelector("[data-strip-item]")).not.toBeNull();
    expect(
      strip.querySelectorAll("[data-slot=query-facet]").length,
    ).toBeGreaterThan(0);
  });

  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper({ group: [] });
    render(
      <GroupStrip
        className="group-strip"
        facets={FACETS}
        layout="timeline"
      />,
      { wrapper },
    );
    await screen.findByTestId("group-strip");

    expect(screen.getByTestId("group-strip").className).toBe("group-strip");
  });

  it("draws one Tags facet while the link names no grouping", async () => {
    await renderStrip([], true);

    expect(readButtonNames()).toBe("GroupTagsMonthDay");
  });

  it.each([
    { layout: "calendar-month", names: "GroupMonthWeekDayTags" },
    { layout: "calendar-week", names: "GroupWeekDayTags" },
    { layout: "calendar-day", names: "GroupDayTags" },
    { layout: "table", names: "GroupTags" },
    { layout: "timeline", names: "GroupTagsMonthDay" },
  ] as const)(
    "draws the one Tags facet on the $layout too, with the periods it sets",
    async ({ layout, names }) => {
      await renderStrip([], true, layout);

      expect(readButtonNames()).toBe(names);
    },
  );

  it("cannot remove the Tags facet, so some grouping always stays", async () => {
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

  it("draws one facet per level, in order, joined to the Group button", async () => {
    await renderStrip([TYPE]);

    expect(readButtonNames()).toBe("GroupTypeMonthDay");
  });

  it("labels a level that groups by a tag's children with the tag's own name", async () => {
    await renderStrip([{ field: "tag:type", parent: "aspect" }]);

    expect(readButtonNames()).toBe("GroupAspectMonthDay");
    expect(screen.getByTitle("Type › Aspect")).toBeDefined();
  });

  it("opens a facet on the whole tree, and a branch's name only opens it", async () => {
    const { getSearch } = await renderStrip([TYPE]);

    fireEvent.click(screen.getByRole("button", { name: "Type" }));
    fireEvent.click(await screen.findByText("Aspect"));

    expect(getSearch().group).toStrictEqual([TYPE]);

    fireEvent.click(screen.getByRole("checkbox", { name: "Aspect" }));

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
    expect(screen.getByRole("checkbox", { name: "Type" })).toBeDefined();

    fireEvent.click(screen.getByText("Type"));

    expect(getSearch().group).toBeUndefined();
  });

  it("groups by a groupable root when its box is picked", async () => {
    const { getSearch } = await renderStrip([{ field: "day" }]);

    fireEvent.click(screen.getByRole("button", { name: "Group" }));
    fireEvent.click(await screen.findByRole("checkbox", { name: "Type" }));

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
    expect(screen.queryByRole("checkbox", { name: "Type" })).toBeNull();
  });

  it("replaces the default grouping when a root is picked", async () => {
    const { getSearch } = await renderStrip([], true);

    fireEvent.click(screen.getByRole("button", { name: "Group" }));
    fireEvent.click(await screen.findByRole("checkbox", { name: "Type" }));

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
    fireEvent.click(await screen.findByRole("checkbox", { name: "Type" }));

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
      within(tag.closest<HTMLElement>("[role=treeitem]") ?? document.body)
        .queryAllByRole("checkbox")
        .some((box) => box.getAttribute("aria-label") === "Tag"),
    ).toBe(false);
  });

  it.each(["calendar-month", "calendar-week", "calendar-day"] as const)(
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

  it.each(LAYOUT_NAMES)(
    "puts Collapse all and Expand all in each facet's menu in the %s, as the groups allow",
    async (layout) => {
      const collapseAll = vi.fn();
      const expandAll = vi.fn();

      await renderWithSearch(
        <LayoutGroupsContext
          value={{
            canCollapse: () => true,
            canExpand: () => true,
            collapseAll,
            dispatch: () => {},
            expandAll,
            provided: true,
            state: INITIAL_LAYOUT_GROUPS,
          }}
        >
          <GroupStrip
            facets={FACETS}
            layout={layout}
          />
        </LayoutGroupsContext>,
        { group: [TYPE] },
      );
      fireEvent.click(screen.getByRole("button", { name: "Type options" }));
      fireEvent.click(
        await screen.findByRole("menuitem", { name: "Collapse all" }),
      );

      expect(collapseAll).toHaveBeenCalledWith([0]);

      fireEvent.click(screen.getByRole("button", { name: "Type options" }));
      fireEvent.click(
        await screen.findByRole("menuitem", { name: "Expand all" }),
      );

      expect(expandAll).toHaveBeenCalledWith([0]);
    },
  );

  it("offers the Charts' facets Collapse all while a group is open, as the other layouts do", async () => {
    await renderWithSearch(
      <LayoutGroupsContext
        value={{
          canCollapse: () => true,
          canExpand: () => true,
          collapseAll: () => {},
          dispatch: () => {},
          expandAll: () => {},
          provided: true,
          state: { ...INITIAL_LAYOUT_GROUPS, expanded: new Set(["a"]) },
        }}
      >
        <GroupStrip
          facets={FACETS}
          layout="charts"
        />
      </LayoutGroupsContext>,
      { group: [TYPE] },
    );
    fireEvent.click(screen.getByRole("button", { name: "Type options" }));

    await screen.findByRole("menuitem", { name: "Expand all" });

    expect(
      screen.getByRole("menuitem", { name: "Collapse all" }),
    ).toBeDefined();
  });

  it("draws no button for a group opened by name", async () => {
    await renderWithSearch(
      <LayoutGroupsContext
        value={{
          canCollapse: () => false,
          canExpand: () => false,
          collapseAll: () => {},
          dispatch: vi.fn<LayoutGroupsValue["dispatch"]>(),
          expandAll: () => {},
          provided: true,
          state: {
            ...INITIAL_LAYOUT_GROUPS,
            groupIds: ["/0:alpha"],
            picked: [{ color: "red", id: "/0:alpha", label: "Alpha" }],
          },
        }}
      >
        <GroupStrip
          facets={FACETS}
          layout="charts"
        />
      </LayoutGroupsContext>,
      { group: [TYPE] },
    );

    expect(screen.queryByText("Alpha")).toBeNull();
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
          layout="table"
        />,
        isDefaultGrouping ? {} : { group: grouping },
      );

      return fold;
    }

    it("shows the Group button and a count of its facets, and unfolds when it is pressed", async () => {
      const fold = await renderFolded(true);
      const strip = screen.getByTestId("group-strip");

      expect(strip.querySelectorAll("button")).toHaveLength(2);
      expect(screen.queryByRole("button", { name: "Type options" })).toBeNull();

      const count = screen.getByRole("button", { name: /2 Facets/u });

      expect(count.title).toBe("Type, Start / Year");

      fireEvent.click(count);

      expect(fold.onUnfold).toHaveBeenCalledTimes(1);
    });

    it("counts the one Tags facet of the default grouping", async () => {
      await renderFolded(true, [], true);

      expect(screen.getByRole("button", { name: /1 Facet,/u }).title).toBe(
        "Tags",
      );
    });

    it("folds from a facet's menu while it is unfolded", async () => {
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

  it("draws disambiguated API tag labels in a Group facet's menu while keeping plain labels as before", async () => {
    expect.hasAssertions();

    await renderWithSearch(
      <GroupStrip
        facets={[
          facet({
            id: "tag-aspect",
            name: "Aspect",
            values: [
              facetValue({
                count: 2,
                depth: 1,
                id: "tag-major",
                name: "Major",
                names: ["Major"],
                path: "major",
              }),
              facetValue({
                count: 1,
                depth: 2,
                id: "tag-major-conjunction",
                name: "Major Conjunction",
                names: ["Major", "Conjunction"],
                path: "major_conjunction",
              }),
              facetValue({
                count: 1,
                depth: 2,
                id: "tag-square",
                name: "Square",
                names: ["Major", "Square"],
                path: "major_square",
              }),
            ],
          }),
          facet({
            id: "tag-planetary",
            name: "Planetary",
            values: [
              facetValue({
                count: 1,
                depth: 1,
                id: "tag-synodic",
                name: "Synodic",
                names: ["Synodic"],
                path: "synodic",
              }),
              facetValue({
                count: 1,
                depth: 2,
                id: "tag-synodic-conjunction",
                name: "Synodic Conjunction",
                names: ["Synodic", "Conjunction"],
                path: "synodic_conjunction",
              }),
            ],
          }),
        ]}
        layout="table"
      />,
      {},
    );

    fireEvent.click(screen.getByRole("button", { name: "Tags" }));
    fireEvent.click(await screen.findByText("Aspect"));
    fireEvent.click(await screen.findByText("Major"));
    fireEvent.click(await screen.findByText("Planetary"));
    fireEvent.click(await screen.findByText("Synodic"));

    await expect(
      screen.findByRole("treeitem", { name: /^Major Conjunction/u }),
    ).resolves.toBeDefined();
    await expect(
      screen.findByRole("treeitem", { name: /^Synodic Conjunction/u }),
    ).resolves.toBeDefined();
    await expect(
      screen.findByRole("treeitem", { name: /^Square/u }),
    ).resolves.toBeDefined();
  });
});
