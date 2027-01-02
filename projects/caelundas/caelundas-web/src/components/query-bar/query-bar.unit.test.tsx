import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  attributeRow,
  attributeValue,
  DERIVED_ATTRIBUTE_ROWS,
  ROOT_ROW,
  valuedAttribute,
} from "../../../testing/calendar/calendar-builders";
import { findLayoutRow } from "../../../testing/calendar/calendar-page";
import { periodRule } from "../../../testing/event-filters";
import {
  createSearchWrapper,
  renderWithSearch,
} from "../../../testing/render-with-search";

import { QueryBar } from "./query-bar";

import type { QueryBarProperties } from "./query-bar";

const ATTRIBUTES = [
  ROOT_ROW,
  attributeRow({ isGroupingDefault: true, name: "Type", slug: "type" }),
  attributeRow({
    isSelectable: false,
    name: "Aspect",
    operators: [],
    parents: [{ order: 1, slug: "type" }],
    slug: "aspect",
    valueType: null,
  }),
  ...DERIVED_ATTRIBUTE_ROWS,
];

const VALUED_ATTRIBUTES = [
  valuedAttribute({
    id: "type",
    name: "Type",
    values: [
      attributeValue({
        count: 1,
        id: "aspect",
        name: "Aspect",
      }),
    ],
  }),
];

/** The names of the floating bar's buttons, in order. */
function listButtons(): string[] {
  return within(screen.getByTestId("query-sheet-bar"))
    .getAllByRole("button")
    .map((button) => button.textContent.replace(/\d+$/u, ""));
}

function listGroups(): string[] {
  return screen
    .getAllByRole("group")
    .flatMap((group) => group.getAttribute("aria-label") ?? []);
}

async function openDisplay(): Promise<void> {
  fireEvent.click(
    within(screen.getByRole("group", { name: "Settings" })).getByRole(
      "button",
      {
        name: "Settings",
      },
    ),
  );
  await screen.findByRole("tree");
}

async function renderBar(
  properties: Partial<QueryBarProperties> = {},
  search: Readonly<Record<string, unknown>> = {},
): ReturnType<typeof renderWithSearch> {
  return renderWithSearch(
    <QueryBar
      attributes={ATTRIBUTES}
      layout="timeline"
      valuedAttributes={VALUED_ATTRIBUTES}
      {...properties}
    />,
    search,
  );
}

function row(name: RegExp): HTMLElement {
  return screen.getByRole("treeitem", { name });
}

/** The one rule of a duration's ticked units. */
function units(...values: string[]): unknown {
  return { field: "duration", operator: "IS", values };
}

describe(QueryBar, () => {
  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper();

    render(
      <QueryBar
        attributes={ATTRIBUTES}
        className="query-bar"
        layout="timeline"
        valuedAttributes={VALUED_ATTRIBUTES}
      />,
      {
        wrapper,
      },
    );

    expect(screen.getByTestId("query-bar").className).toBe("query-bar");
  });

  it("draws the shared strips in the shared order in the timeline", async () => {
    await renderBar();

    expect(listGroups()).toStrictEqual([
      "Settings",
      "Layout",
      "View",
      "Group",
      "Sort",
      "Filter",
    ]);
  });

  it("draws Group in every view, the month's only coloring events", async () => {
    await renderBar({ layout: "calendar-week" });

    expect(screen.queryByRole("group", { name: "Group" })).not.toBeNull();
  });

  it("draws Select, for the table's columns, in the table only", async () => {
    await renderBar({ layout: "table" });

    expect(screen.getByRole("group", { name: "Select" })).toBeDefined();
  });

  it("draws Settings, Layout, View, Filter, and Skyfield strips in the skyfield layout", async () => {
    await renderBar({ layout: "skyfield" });

    expect(listGroups()).toStrictEqual([
      "Settings",
      "Layout",
      "View",
      "Filter",
      "Altitude",
      "Longitude",
      "Zoom",
      "Focus",
      "Play",
    ]);
  });

  it.each(["charts", "totals"] as const)(
    "draws Select, Group, Sort and Filter, but no Page, in the %s",
    async (layout) => {
      await renderBar(
        { layout },
        {
          selecting: {
            attributes: [],
            metrics: ["events", "progressive-events"],
          },
        },
      );

      expect(listGroups()).toStrictEqual([
        "Settings",
        "Layout",
        "View",
        "Select",
        "Group",
        "Sort",
        "Filter",
      ]);
      expect(screen.getByText("Progressive events")).toBeDefined();
    },
  );

  it("writes a change of the metrics to the link", async () => {
    const { getSearch } = await renderBar(
      { layout: "charts" },
      {
        selecting: {
          attributes: [],
          metrics: ["events", "progressive-events"],
        },
      },
    );

    fireEvent.click(screen.getByRole("button", { name: "Progressive events" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    await waitFor(() => {
      expect(getSearch().selecting).toStrictEqual({
        attributes: [],
        metrics: ["events"],
      });
    });
  });

  it("takes a valuedAttribute away before the attributes are read", async () => {
    const { getSearch } = await renderBar(
      {
        attributes: [],
        isLoading: true,
        layout: "table",
        valuedAttributes: [],
      },
      {
        grouping: { facets: ["sign", "body"] },
        sorting: { facets: [{ field: "start", order: "DESCENDING" }] },
      },
    );

    // Named by the link until the attributes name them.
    fireEvent.click(screen.getByRole("button", { name: "Sign" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    await waitFor(() => {
      expect(getSearch().grouping).toStrictEqual({ facets: ["body"] });
    });
    expect(listGroups()).toContain("Page");
  });

  it("draws Page last, in the table only", async () => {
    await renderBar({
      layout: "table",
      page: { count: 2, page: 1, size: 100, total: 150 },
    });

    // The shared Page strip groups its arrows apart.
    expect(listGroups()).toStrictEqual([
      "Settings",
      "Layout",
      "View",
      "Select",
      "Group",
      "Sort",
      "Filter",
      "Page",
      "Page pager",
    ]);
  });

  it("opens the Sort menu on the first root, Results, its sorts showing", async () => {
    await renderBar({ layout: "table" });

    fireEvent.click(
      within(screen.getByRole("group", { name: "Sort" })).getByRole("button", {
        name: "Sort",
      }),
    );

    await expect(
      screen.findByRole("treeitem", { name: /^Results/u }),
    ).resolves.toBeDefined();
    expect(screen.getByRole("treeitem", { name: /^Event/u })).toBeDefined();
    expect(screen.getByRole("treeitem", { name: /^Count/u })).toBeDefined();
  });

  it("ticks a duration's units into one rule, beside its typed minutes", async () => {
    const typed = { field: "duration", operator: "AT_LEAST", values: ["60"] };
    const { getSearch } = await renderBar(
      { layout: "table" },
      { filtering: { rules: [typed] } },
    );

    fireEvent.click(
      within(screen.getByRole("group", { name: "Filter" })).getByRole(
        "button",
        {
          name: "Filter",
        },
      ),
    );
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Event/u }));
    fireEvent.click(screen.getByRole("treeitem", { name: /^Duration/u }));
    fireEvent.click(row(/^Hours/u));
    await waitFor(() => {
      expect(getSearch().filtering?.rules).toStrictEqual([
        typed,
        units("duration-hour"),
      ]);
    });
    fireEvent.click(row(/^Days/u));
    await waitFor(() => {
      expect(getSearch().filtering?.rules).toStrictEqual([
        typed,
        units("duration-hour", "duration-day"),
      ]);
    });

    expect(screen.getByLabelText<HTMLInputElement>("Value").value).toBe("60");

    fireEvent.click(row(/^Hours/u));
    await waitFor(() => {
      expect(getSearch().filtering?.rules).toStrictEqual([
        typed,
        units("duration-day"),
      ]);
    });
    fireEvent.click(row(/^Days/u));

    await waitFor(() => {
      expect(getSearch().filtering?.rules).toStrictEqual([typed]);
    });
  });

  it("draws each view as a link to what picking it writes", async () => {
    await renderBar({ layout: "table" }, { "skyfield.stars": false });
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    const view = await screen.findByRole("treeitem", { name: /^All Events/u });

    expect(view.querySelector("a")?.getAttribute("href")).toContain(
      "skyfield.stars=false",
    );
  });

  it("writes a page to the link, and nothing else", async () => {
    const { getSearch } = await renderBar(
      {
        layout: "table",
        page: { count: 2, page: 1, size: 100, total: 150 },
      },
      { layout: "table" },
    );
    fireEvent.click(screen.getByRole("button", { name: /next page/iu }));

    await waitFor(() => {
      expect(getSearch()).toStrictEqual({
        layout: "table",
        pagination: { page: 2, size: 100 },
      });
    });
  });

  describe("compact query controls", () => {
    const compact = { display: ["compact"] };

    it("draws Group, Filter and Sort, with no page but the table's", async () => {
      await renderBar({}, compact);

      expect(screen.getByRole("button", { name: /^Group/u })).toBeDefined();
      expect(screen.getByRole("button", { name: /^Sort/u })).toBeDefined();
      expect(listButtons()).toStrictEqual([
        "Filter",
        "Sort",
        "Group",
        "View",
        "Layout",
        "Settings",
      ]);
    });

    it.each(["timeline", "table", "skyfield"] as const)(
      "counts the results on the button that closes the %s's sheet",
      async (layout) => {
        await renderBar({ layout, total: 14 }, compact);
        fireEvent.click(screen.getByRole("button", { name: /^Filter/u }));

        expect(
          screen.getByRole("button", { name: "Show 14 results" }),
        ).toBeDefined();
      },
    );

    it("draws the skyfield's controls and Filter, with no Group or Sort", async () => {
      await renderBar({ layout: "skyfield" }, compact);

      expect(screen.queryByRole("button", { name: /^Group/u })).toBeNull();
      expect(listButtons()).toStrictEqual([
        "Skyfield",
        "Filter",
        "View",
        "Layout",
        "Settings",
      ]);

      fireEvent.click(screen.getByRole("button", { name: /^Skyfield/u }));

      await expect(
        screen.findByRole("slider", { name: "Altitude" }),
      ).resolves.toBeDefined();
    });

    it("writes a picked layout to the link", async () => {
      const { getSearch } = await renderBar({}, compact);
      fireEvent.click(screen.getByRole("button", { name: /^Layout/u }));
      fireEvent.click(await screen.findByRole("treeitem", { name: /^Table/u }));

      await waitFor(() => {
        expect(getSearch().layout).toBe("table");
      });
    });

    it("writes a picked timeline period to the link as its days", async () => {
      const { getSearch } = await renderBar({}, compact);
      fireEvent.click(screen.getByRole("button", { name: /^Layout/u }));
      fireEvent.click(await findLayoutRow("timeline-week"));

      await waitFor(() => {
        expect(getSearch().filtering?.rules).toStrictEqual([
          periodRule("this-week"),
        ]);
      });

      expect(getSearch().layout).toBe("timeline");
    });

    it("writes a picked projection to the link with the skyfield, and ticks it", async () => {
      const { getSearch } = await renderBar(
        { layout: "skyfield" },
        {
          ...compact,
          layout: "skyfield",
          "skyfield.projection": "hammer",
        },
      );
      fireEvent.click(screen.getByRole("button", { name: /^Layout/u }));

      const hammer = await findLayoutRow("skyfield-hammer");
      const mercator = await findLayoutRow("skyfield-mercator");

      expect(hammer.getAttribute("aria-selected")).toBe("true");
      expect(mercator.getAttribute("aria-selected")).toBe("false");

      fireEvent.click(mercator);

      await waitFor(() => {
        expect(getSearch()).toMatchObject({
          layout: "skyfield",
          "skyfield.projection": "mercator",
        });
      });
    });
  });

  describe("layout", () => {
    it("opens on the layout in use, and drills down to a projection", async () => {
      const { getSearch } = await renderBar({ layout: "table" });

      fireEvent.click(screen.getByRole("button", { name: "Layout" }));

      const database = await screen.findByRole("group", { name: "Database" });

      expect(
        within(database)
          .getByRole("treeitem", { name: "Table" })
          .getAttribute("aria-selected"),
      ).toBe("true");

      fireEvent.click(screen.getByRole("treeitem", { name: "Skyfield" }));

      const skyfield = screen.getByRole("group", { name: "Skyfield" });

      expect(within(skyfield).getAllByRole("treeitem")).toHaveLength(9);
      expect(screen.queryByRole("group", { name: "Database" })).toBeNull();

      fireEvent.click(await findLayoutRow("skyfield-hammer"));

      await waitFor(() => {
        expect(getSearch()).toMatchObject({
          layout: "skyfield",
          "skyfield.projection": "hammer",
        });
      });
    });
  });

  describe("on a phone", () => {
    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it("turns a link to the grid into the list, on the page it names", async () => {
      vi.stubGlobal("innerWidth", 390);
      const { getSearch } = await renderBar(
        { layout: "grid" },
        { layout: "grid", pagination: { page: 3, size: 100 } },
      );

      await waitFor(() => {
        expect(getSearch().layout).toBe("list");
      });

      expect(getSearch().pagination).toStrictEqual({ page: 3, size: 100 });
    });
  });

  describe("display", () => {
    it("draws one facet, the symbols, which a press switches and no menu or ellipsis joins", async () => {
      const { getSearch } = await renderBar({ layout: "table" });
      const strip = screen.getByRole("group", { name: "Settings" });

      expect(strip.textContent).toBe("SettingsGlyphs");
      expect(within(strip).getAllByRole("button")).toHaveLength(2);

      fireEvent.click(within(strip).getByRole("button", { name: /^Glyphs/u }));

      await waitFor(() => {
        expect(getSearch().display).toStrictEqual(["colors", "emojis"]);
      });

      expect(strip.textContent).toBe("SettingsEmojis");
      expect(screen.queryByRole("tree")).toBeNull();

      fireEvent.click(within(strip).getByRole("button", { name: /^Emojis/u }));

      await waitFor(() => {
        expect(strip.textContent).toBe("SettingsGlyphs");
      });
    });

    it("lists Emojis, Colors and Skyfield, then Icons on a calendar", async () => {
      await renderBar({ layout: "calendar-week" });
      await openDisplay();

      expect(row(/^Emojis/u)).toBeDefined();
      expect(row(/^Colors/u)).toBeDefined();
      expect(row(/^Icons/u)).toBeDefined();
      expect(row(/^Skyfield/u)).toBeDefined();
      expect(
        screen.queryByRole("treeitem", { name: /Compare to previous/u }),
      ).toBeNull();
    });

    it("ticks the emojis and clears the colors, in the link", async () => {
      const { getSearch } = await renderBar({ layout: "table" });

      await openDisplay();
      fireEvent.click(row(/^Emojis/u));

      await waitFor(() => {
        expect(getSearch().display).toStrictEqual(["colors", "emojis"]);
      });

      fireEvent.click(row(/^Colors/u));

      await waitFor(() => {
        expect(getSearch().display).toStrictEqual(["emojis"]);
      });
    });

    it("writes a skyfield row's tick to its own key, not the display", async () => {
      const { getSearch } = await renderBar({ layout: "skyfield" });

      await openDisplay();
      fireEvent.click(row(/^Skyfield/u));
      await screen.findByRole("treeitem", { name: /^Stars/u });
      fireEvent.click(within(row(/^Stars/u)).getByTestId("query-option-box"));

      await waitFor(() => {
        expect(getSearch()["skyfield.stars"]).toBe(false);
      });

      expect(getSearch().display).toBeUndefined();
    });

    it("opens the Skyfield to its opacity slider and color pickers", async () => {
      await renderBar({ layout: "table" });
      await openDisplay();
      fireEvent.click(row(/^Skyfield/u));
      await screen.findByRole("treeitem", { name: /^Backdrop/u });
      fireEvent.click(row(/^Backdrop/u));

      const opacity = await screen.findByRole("treeitem", { name: /Opacity/u });

      expect(
        within(opacity)
          .getByRole("slider", { hidden: true })
          .getAttribute("step"),
      ).toBe("0.05");

      fireEvent.click(row(/^Sky colors/u));

      expect(
        within(
          await screen.findByRole("treeitem", { name: /Skyfield top color/u }),
        ).getByTestId("query-option-color"),
      ).toBeDefined();
    });

    it("offers the comparison on a metric layout, disabled while grouped by dates", async () => {
      await renderBar(
        { layout: "charts" },
        { grouping: { facets: ["month"] }, layout: "charts" },
      );
      await openDisplay();

      const compare = row(/^Compare to previous period/u);

      expect(compare.getAttribute("aria-disabled")).toBe("true");
      expect(compare.textContent).toContain(
        "Not available while grouped by dates",
      );
    });

    it("offers the comparison while grouped by weekday and hour", async () => {
      await renderBar(
        { layout: "charts" },
        { grouping: { facets: ["weekday", "hour"] }, layout: "charts" },
      );
      await openDisplay();

      expect(
        row(/^Compare to previous period/u).getAttribute("aria-disabled"),
      ).not.toBe("true");
    });
  });
});
