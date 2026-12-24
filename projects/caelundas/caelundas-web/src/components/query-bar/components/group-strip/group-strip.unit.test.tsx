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
    id: "event-type",
    name: "Event Type",
    section: "Event",
    values: [
      facetValue({ count: 1, id: "event-type_direction", name: "Direction" }),
    ],
  }),
  facet({
    id: "body",
    isDefaultGroup: false,
    name: "Body",
    section: "Celestial",
    values: [
      facetValue({
        count: 1,
        id: "body_sun",
        name: "Sun",
        section: "Luminaries",
      }),
      facetValue({
        count: 1,
        id: "body_mars",
        name: "Mars",
        section: "Planets",
      }),
    ],
  }),
  ...DERIVED_FACETS,
];

const TYPE: EventGroupLevelInput = { field: "tag:event-type" };
const BODY: EventGroupLevelInput = { field: "tag:body" };
const DAY: EventGroupLevelInput = { field: "day" };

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

  it("draws the Event Type facet while the link names no grouping", async () => {
    await renderStrip([], true);

    expect(readButtonNames()).toBe("GroupEvent TypeMonthDay");
  });

  it.each([
    { layout: "month", names: "GroupMonthWeekDayEvent Type" },
    { layout: "week", names: "GroupWeekDayEvent Type" },
    { layout: "day", names: "GroupDayEvent Type" },
    { layout: "table", names: "GroupEvent Type" },
    { layout: "timeline", names: "GroupEvent TypeMonthDay" },
  ] as const)(
    "draws the default facet on the $layout too, with the periods it sets",
    async ({ layout, names }) => {
      await renderStrip([], true, layout);

      expect(readButtonNames()).toBe(names);
    },
  );

  it("cannot remove the default facet, so some grouping always stays", async () => {
    const { getSearch } = await renderStrip([], true);

    fireEvent.click(screen.getByRole("button", { name: "Event Type options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    expect(
      screen
        .getByRole("menuitem", { name: "Remove" })
        .getAttribute("aria-disabled"),
    ).toBe("true");
    expect(getSearch().group).toBeUndefined();
  });

  it("draws one facet per level, in order, joined to the Group button", async () => {
    await renderStrip([BODY]);

    expect(readButtonNames()).toBe("GroupBodyMonthDay");
  });

  it.each([
    ["its own key", ["body"]],
    ["every value", ["body_sun", "body_mars"]],
  ])("reads Body, never a count, when a level names %s", async (_, tags) => {
    await renderStrip([{ field: "tag:body", tags }]);

    expect(readButtonNames()).toBe("GroupBodyMonthDay");
  });

  it("reads a level of one value by that value's name", async () => {
    await renderStrip([{ field: "tag:body", tags: ["body_mars"] }]);

    expect(readButtonNames()).toBe("GroupMarsMonthDay");
    expect(screen.getByTitle("Body › Mars")).toBeDefined();
  });

  it("takes a level out from its ellipsis menu", async () => {
    const { getSearch } = await renderStrip([BODY]);

    fireEvent.click(screen.getByRole("button", { name: "Body options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    await waitFor(() => {
      expect(getSearch().group).toBeUndefined();
    });
  });

  it("moves a level right from its menu", async () => {
    const { getSearch } = await renderStrip([TYPE, BODY]);

    fireEvent.click(screen.getByRole("button", { name: "Event Type options" }));
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Move right" }),
    );

    await waitFor(() => {
      expect(getSearch().group).toStrictEqual([BODY, TYPE]);
    });
  });

  it("moves a level left from its menu", async () => {
    const { getSearch } = await renderStrip([TYPE, BODY]);

    fireEvent.click(screen.getByRole("button", { name: "Body options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Move left" }));

    await waitFor(() => {
      expect(getSearch().group).toStrictEqual([BODY, TYPE]);
    });
  });

  it("opens a field's row by its name without changing a pick, and clears it by its box", async () => {
    const { getSearch } = await renderStrip([BODY]);

    fireEvent.click(screen.getByRole("button", { name: "Body" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Body/u }));

    expect(getSearch().group).toStrictEqual([BODY]);
    await expect(
      screen.findByRole("treeitem", { name: /^Mars/u }),
    ).resolves.toBeDefined();

    fireEvent.click(screen.getByRole("checkbox", { name: "Body" }));

    await waitFor(() => {
      expect(getSearch().group).toBeUndefined();
    });
  });

  it("gives headings and sections no box, and every field one", async () => {
    await renderStrip([{ field: "tag:body", tags: ["body_mars"] }]);

    fireEvent.click(screen.getByRole("button", { name: "Group" }));

    await screen.findByRole("checkbox", { name: "Body" });

    expect(screen.getByRole("checkbox", { name: "Event Type" })).toBeDefined();

    fireEvent.click(screen.getByRole("treeitem", { name: /^Body/u }));
    await screen.findByRole("treeitem", { name: /^Mars/u });

    for (const name of ["Celestial", "Event", "Luminaries", "Planets"]) {
      expect(screen.getByText(name)).toBeDefined();
      expect(screen.queryByRole("checkbox", { name })).toBeNull();
    }
  });

  it("writes a field's one key when its box is ticked", async () => {
    const { getSearch } = await renderStrip([DAY]);

    fireEvent.click(screen.getByRole("button", { name: "Group" }));
    fireEvent.click(await screen.findByRole("checkbox", { name: "Body" }));

    await waitFor(() => {
      expect(getSearch().group).toStrictEqual([DAY, BODY]);
    });
  });

  it("replaces the default grouping when a field is picked", async () => {
    const { getSearch } = await renderStrip([], true);

    fireEvent.click(screen.getByRole("button", { name: "Group" }));
    fireEvent.click(await screen.findByRole("checkbox", { name: "Body" }));

    await waitFor(() => {
      expect(getSearch().group).toStrictEqual([BODY]);
    });
  });

  it("writes some values, then the field alone once every value is ticked", async () => {
    const { getSearch } = await renderStrip([DAY]);

    fireEvent.click(screen.getByRole("button", { name: "Group" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Body/u }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Mars/u }));

    await waitFor(() => {
      expect(getSearch().group).toStrictEqual([
        DAY,
        { field: "tag:body", tags: ["body_mars"] },
      ]);
    });

    fireEvent.click(screen.getByRole("treeitem", { name: /^Sun/u }));

    await waitFor(() => {
      expect(getSearch().group).toStrictEqual([DAY, BODY]);
    });
  });

  it("narrows a whole field to a value ticked beneath it", async () => {
    const { getSearch } = await renderStrip([BODY]);

    fireEvent.click(screen.getByRole("button", { name: "Group" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Body/u }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Mars/u }));

    await waitFor(() => {
      expect(getSearch().group).toStrictEqual([
        { field: "tag:body", tags: ["body_mars"] },
      ]);
    });
  });

  it.each(["Mars", "Planets"])(
    "finds a value searched as %s, and picking it groups by it",
    async (query) => {
      const { getSearch } = await renderStrip([DAY]);

      fireEvent.click(screen.getByRole("button", { name: "Group" }));
      fireEvent.change(await screen.findByRole("textbox"), {
        target: { value: query },
      });
      fireEvent.click(await screen.findByRole("treeitem", { name: /^Mars/u }));

      await waitFor(() => {
        expect(getSearch().group).toStrictEqual([
          DAY,
          { field: "tag:body", tags: ["body_mars"] },
        ]);
      });
    },
  );

  it("does not give a field the menu leaves out a checkbox", async () => {
    await renderWithSearch(
      <GroupStrip
        facets={[
          facet({
            id: "body",
            isGroupable: false,
            name: "Body",
            values: [facetValue({ count: 1, id: "body_mars", name: "Mars" })],
          }),
        ]}
        layout="timeline"
      />,
      { group: [DAY] },
    );

    fireEvent.click(screen.getByRole("button", { name: "Group" }));

    await expect(screen.findByText("Body")).resolves.toBeDefined();
    expect(screen.queryByRole("checkbox", { name: "Body" })).toBeNull();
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

  it.each(LAYOUT_NAMES)(
    "puts Collapse all and Expand all in each facet's menu in the %s, as the groups allow",
    async (layout) => {
      const collapseAll = vi.fn<() => void>();
      const expandAll = vi.fn<() => void>();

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
      fireEvent.click(
        screen.getByRole("button", { name: "Event Type options" }),
      );
      fireEvent.click(
        await screen.findByRole("menuitem", { name: "Collapse all" }),
      );

      expect(collapseAll).toHaveBeenCalledWith([0]);

      fireEvent.click(
        screen.getByRole("button", { name: "Event Type options" }),
      );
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
    fireEvent.click(screen.getByRole("button", { name: "Event Type options" }));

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
    fireEvent.click(screen.getByRole("button", { name: "Event Type options" }));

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
      expect(
        screen.queryByRole("button", { name: "Event Type options" }),
      ).toBeNull();

      const count = screen.getByRole("button", { name: /2 Facets/u });

      expect(count.title).toBe("Event Type, Start / Year");

      fireEvent.click(count);

      expect(fold.onUnfold).toHaveBeenCalledTimes(1);
    });

    it("counts the one facet of the default grouping", async () => {
      await renderFolded(true, [], true);

      expect(screen.getByRole("button", { name: /1 Facet,/u }).title).toBe(
        "Event Type",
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
});
