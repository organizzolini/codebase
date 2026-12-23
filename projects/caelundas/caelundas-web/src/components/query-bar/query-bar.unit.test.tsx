import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { facet, facetValue } from "../../../testing/calendar/calendar-builders";
import {
  createSearchWrapper,
  renderWithSearch,
} from "../../../testing/render-with-search";

import { EMPTY_EVENT_FILTER } from "./components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { QueryBar } from "./query-bar";

import type { QueryBarProperties } from "./query-bar";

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
    ],
  }),
];

function listGroups(): string[] {
  return screen
    .getAllByRole("group")
    .flatMap((group) => group.getAttribute("aria-label") ?? []);
}

async function renderBar(
  properties: Partial<QueryBarProperties> = {},
  search: Readonly<Record<string, unknown>> = {},
): ReturnType<typeof renderWithSearch> {
  return renderWithSearch(
    <QueryBar
      facets={FACETS}
      layout="timeline"
      {...properties}
    />,
    search,
  );
}

async function renderFolded(
  fold?: string,
): ReturnType<typeof renderWithSearch> {
  return renderBar({ layout: "table" }, { filter: EMPTY_EVENT_FILTER, fold });
}

describe(QueryBar, () => {
  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper();

    render(
      <QueryBar
        className="query-bar"
        facets={FACETS}
        layout="timeline"
      />,
      {
        wrapper,
      },
    );

    expect(screen.getByTestId("query-bar").className).toBe("query-bar");
  });

  it("draws Layout, Display, View, Group, Sort, then Filter in the timeline", async () => {
    await renderBar();

    expect(listGroups()).toStrictEqual([
      "Layout",
      "Display",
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

    expect(screen.getByTestId("select-strip")).toBeDefined();
  });

  it("draws Layout, Display, View, Filter, and Skyfield strips in the skyfield layout", async () => {
    await renderBar({ layout: "skyfield" });

    expect(listGroups()).toStrictEqual([
      "Layout",
      "Display",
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
        { "select.metrics": ["events", "progressive-events"] },
      );

      expect(listGroups()).toStrictEqual([
        "Layout",
        "Display",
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
      { "select.metrics": ["events", "progressive-events"] },
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Progressive events options" }),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    await waitFor(() => {
      expect(getSearch()["select.metrics"]).toStrictEqual(["events"]);
    });
  });

  it("draws Layout, Display, View, then the rest, in that order", async () => {
    await renderBar({
      layout: "table",
      page: { count: 2, limit: 100, page: 1, total: 150 },
    });

    const names = listGroups();

    expect(names.slice(0, 3)).toStrictEqual(["Layout", "Display", "View"]);
    expect(names.indexOf("Page")).toBe(3);
  });

  it("draws Page after View and before Select, in the table only", async () => {
    await renderBar({
      layout: "table",
      page: { count: 2, limit: 100, page: 1, total: 150 },
    });

    const names = listGroups();

    expect(names.indexOf("Page")).toBe(names.indexOf("View") + 1);
    expect(names.indexOf("Select")).toBe(names.indexOf("Page") + 1);
    expect(names.indexOf("Select")).toBeLessThan(names.indexOf("Group"));
  });

  it("words the sort menu's search, and opens its tag order and Metrics", async () => {
    await renderBar({ layout: "table" });

    fireEvent.click(
      within(screen.getByTestId("sort-strip")).getByRole("button", {
        name: "Sort",
      }),
    );

    await expect(
      screen.findByPlaceholderText("Sort by..."),
    ).resolves.toBeDefined();
    expect(
      screen
        .getByRole("treeitem", { name: /^Metrics/u })
        .getAttribute("aria-expanded"),
    ).toBe("true");
  });

  describe("folding", () => {
    it("folds the strips the link names, and no others", async () => {
      await renderFolded("select,sort");

      expect(
        within(screen.getByTestId("select-strip")).getAllByRole("button"),
      ).toHaveLength(2);
      expect(
        within(screen.getByTestId("sort-strip")).getByRole("button", {
          name: /1 facet,/u,
        }),
      ).toBeDefined();
      expect(
        within(screen.getByTestId("group-strip")).queryByTestId(
          "strip-fold-button",
        ),
      ).toBeNull();
    });

    it("writes a strip folded from a facet's menu beside the ones already folded", async () => {
      const { getSearch } = await renderFolded("select");

      fireEvent.click(
        within(screen.getByTestId("sort-strip")).getByRole("button", {
          name: "Tag order options",
        }),
      );
      fireEvent.click(await screen.findByRole("menuitem", { name: "Fold" }));

      await waitFor(() => {
        expect(getSearch().fold).toBe("select,sort");
      });
    });

    it("writes the link without a strip once it is unfolded, and drops it when none is left", async () => {
      const { getSearch } = await renderFolded("select");

      fireEvent.click(screen.getByRole("button", { name: /3 Facets/u }));

      await waitFor(() => {
        expect(getSearch().fold).toBeUndefined();
      });
    });
  });
});
