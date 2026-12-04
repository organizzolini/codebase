import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../testing/calendar/calendar-builders";
import {
  createSearchWrapper,
  renderWithSearch,
} from "../../../../testing/render-with-search";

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
        path: "Aspect",
      }),
    ],
  }),
];

function listGroups(): (null | string)[] {
  return screen
    .getAllByRole("group")
    .map((group) => group.getAttribute("aria-label"));
}

async function renderBar(
  properties: Partial<QueryBarProperties> = {},
  search: Readonly<Record<string, unknown>> = {},
): ReturnType<typeof renderWithSearch> {
  return renderWithSearch(
    <QueryBar
      facets={FACETS}
      layout="timeline"
      views={[]}
      {...properties}
    />,
    search,
  );
}

async function renderFolded(
  fold?: string,
): ReturnType<typeof renderWithSearch> {
  return renderBar({ layout: "table" }, { fold });
}

describe(QueryBar, () => {
  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper();

    render(
      <QueryBar
        className="query-bar"
        facets={FACETS}
        layout="timeline"
        views={[]}
      />,
      { wrapper },
    );

    expect(screen.getByTestId("query-bar").className).toBe("query-bar");
  });

  it("draws View, Group, Sort, then Filter in the timeline", async () => {
    await renderBar();

    expect(listGroups()).toStrictEqual([
      "Saved view",
      "Group",
      "Sort",
      "Filter",
    ]);
  });

  it("draws Group in every view, the month's only coloring events", async () => {
    await renderBar({ layout: "week" });

    expect(screen.queryByRole("group", { name: "Group" })).not.toBeNull();
  });

  it("draws Select, for the table's columns, in the table only", async () => {
    await renderBar({ layout: "table" });

    expect(screen.getByRole("group", { name: "Select" })).toBeDefined();
  });

  it.each(["charts", "totals"] as const)(
    "draws Select, Group, Sort and Filter, but no Page, in the %s",
    async (layout) => {
      await renderBar(
        { layout },
        { "select.metrics": ["events", "progressive-events"] },
      );

      expect(listGroups()).toStrictEqual([
        "Saved view",
        "Select",
        "Group",
        "Sort",
        "Filter",
      ]);
      expect(
        screen.getByRole("button", { name: "Progressive events" }),
      ).toBeDefined();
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
      display: (
        <div
          aria-label="Display"
          role="group"
        />
      ),
      layout: "table",
      layoutStrip: (
        <div
          aria-label="Layout"
          role="group"
        />
      ),
      page: { count: 2, number: 1, size: 100, total: 150 },
    });

    const names = listGroups();

    expect(names.slice(0, 3)).toStrictEqual([
      "Layout",
      "Display",
      "Saved view",
    ]);
    expect(names.indexOf("Page")).toBe(3);
  });

  it("draws Page after View and before Select, in the table only", async () => {
    await renderBar({
      layout: "table",
      page: { count: 2, number: 1, size: 100, total: 150 },
    });

    const names = listGroups();

    expect(names.indexOf("Page")).toBe(names.indexOf("Saved view") + 1);
    expect(names.indexOf("Select")).toBe(names.indexOf("Page") + 1);
    expect(names.indexOf("Select")).toBeLessThan(names.indexOf("Group"));
  });

  describe("folding", () => {
    it("folds the strips the link names, and no others", async () => {
      await renderFolded("select,sort");

      expect(
        within(screen.getByRole("group", { name: "Select" })).getAllByRole(
          "button",
        ),
      ).toHaveLength(2);
      expect(
        within(screen.getByRole("group", { name: "Sort" })).getByRole(
          "button",
          { name: /1 Facet,/u },
        ),
      ).toBeDefined();
      expect(
        within(screen.getByRole("group", { name: "Group" })).queryByTestId(
          "strip-fold-button",
        ),
      ).toBeNull();
    });

    it("writes a strip folded from a chip's menu beside the ones already folded", async () => {
      const { getSearch } = await renderFolded("select");

      fireEvent.click(
        within(screen.getByRole("group", { name: "Sort" })).getByRole(
          "button",
          {
            name: "Tags options",
          },
        ),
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
