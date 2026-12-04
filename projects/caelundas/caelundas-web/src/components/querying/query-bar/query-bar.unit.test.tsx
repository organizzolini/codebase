import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../testing/calendar/calendar-builders";
import { renderWithCatalog } from "../../../../testing/metrics/metric-catalog";

import { QueryBar } from "./query-bar";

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

describe(QueryBar, () => {
  it("applies its class name", () => {
    render(
      <QueryBar
        className="query-bar"
        facets={FACETS}
        filter={undefined}
        grouping={[]}
        layout="timeline"
        onColumnsChange={() => {}}
        onFilterChange={() => {}}
        onGroupingChange={() => {}}
        onPageChange={() => {}}
        onPageSizeChange={() => {}}
        onSortChange={() => {}}
        onViewChange={() => {}}
        sort={undefined}
        views={[]}
      />,
    );

    expect(screen.getByTestId("query-bar").className).toBe("query-bar");
  });

  it("draws View, Group, Sort, then Filter in the timeline", () => {
    renderWithCatalog(
      <QueryBar
        facets={FACETS}
        filter={undefined}
        grouping={[]}
        layout="timeline"
        onColumnsChange={() => {}}
        onFilterChange={() => {}}
        onGroupingChange={() => {}}
        onPageChange={() => {}}
        onPageSizeChange={() => {}}
        onSortChange={() => {}}
        onViewChange={() => {}}
        sort={undefined}
        views={[]}
      />,
    );

    const names = screen
      .getAllByRole("group")
      .map((group) => group.getAttribute("aria-label"));

    expect(names).toStrictEqual(["Saved view", "Group", "Sort", "Filter"]);
  });

  it("draws Group in every view, the month's only coloring events", () => {
    renderWithCatalog(
      <QueryBar
        facets={FACETS}
        filter={undefined}
        grouping={[]}
        layout="week"
        onColumnsChange={() => {}}
        onFilterChange={() => {}}
        onGroupingChange={() => {}}
        onPageChange={() => {}}
        onPageSizeChange={() => {}}
        onSortChange={() => {}}
        onViewChange={() => {}}
        sort={undefined}
        views={[]}
      />,
    );

    expect(screen.queryByRole("group", { name: "Group" })).not.toBeNull();
  });

  it("draws Select, for the table's columns, in the table only", () => {
    renderWithCatalog(
      <QueryBar
        facets={FACETS}
        filter={undefined}
        grouping={[]}
        layout="table"
        onColumnsChange={() => {}}
        onFilterChange={() => {}}
        onGroupingChange={() => {}}
        onPageChange={() => {}}
        onPageSizeChange={() => {}}
        onSortChange={() => {}}
        onViewChange={() => {}}
        sort={undefined}
        views={[]}
      />,
    );

    expect(screen.getByRole("group", { name: "Select" })).toBeDefined();
  });

  it("draws Select, Group, Sort and Filter, but no Page, in the Charts and Totals", () => {
    for (const layout of ["charts", "totals"] as const) {
      const { unmount } = renderWithCatalog(
        <QueryBar
          facets={FACETS}
          filter={undefined}
          grouping={[]}
          layout={layout}
          metrics={["events", "progressive-events"]}
          onColumnsChange={() => {}}
          onFilterChange={() => {}}
          onGroupingChange={() => {}}
          onPageChange={() => {}}
          onPageSizeChange={() => {}}
          onSortChange={() => {}}
          onViewChange={() => {}}
          sort={undefined}
          views={[]}
        />,
      );

      const names = screen
        .getAllByRole("group")
        .map((group) => group.getAttribute("aria-label"));

      expect(names).toStrictEqual([
        "Saved view",
        "Select",
        "Group",
        "Sort",
        "Filter",
      ]);
      expect(
        screen.getByRole("button", { name: "Progressive events" }),
      ).toBeDefined();

      unmount();
    }
  });

  it("writes a change of the metrics through its handler", async () => {
    const onMetricsChange =
      vi.fn<(metrics: readonly string[] | undefined) => void>();

    renderWithCatalog(
      <QueryBar
        facets={FACETS}
        filter={undefined}
        grouping={[]}
        layout="charts"
        metrics={["events", "progressive-events"]}
        onColumnsChange={() => {}}
        onFilterChange={() => {}}
        onGroupingChange={() => {}}
        onMetricsChange={onMetricsChange}
        onPageChange={() => {}}
        onPageSizeChange={() => {}}
        onSortChange={() => {}}
        onViewChange={() => {}}
        sort={undefined}
        views={[]}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Progressive events options" }),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    expect(onMetricsChange).toHaveBeenCalledWith(["events"]);
  });

  it("draws Layout, Display, View, then the rest, in that order", () => {
    renderWithCatalog(
      <QueryBar
        display={
          <div
            aria-label="Display"
            role="group"
          />
        }
        facets={FACETS}
        filter={undefined}
        grouping={[]}
        layout="table"
        layoutStrip={
          <div
            aria-label="Layout"
            role="group"
          />
        }
        onColumnsChange={() => {}}
        onFilterChange={() => {}}
        onGroupingChange={() => {}}
        onPageChange={() => {}}
        onPageSizeChange={() => {}}
        onSortChange={() => {}}
        onViewChange={() => {}}
        page={{ count: 2, number: 1, size: 100, total: 150 }}
        sort={undefined}
        views={[]}
      />,
    );

    const names = screen
      .getAllByRole("group")
      .map((group) => group.getAttribute("aria-label"));

    expect(names.slice(0, 3)).toStrictEqual([
      "Layout",
      "Display",
      "Saved view",
    ]);
    expect(names.indexOf("Page")).toBe(3);
  });

  it("draws Page after View and before Select, in the table only", () => {
    renderWithCatalog(
      <QueryBar
        display={
          <div
            aria-label="Display"
            role="group"
          />
        }
        facets={FACETS}
        filter={undefined}
        grouping={[]}
        layout="table"
        onColumnsChange={() => {}}
        onFilterChange={() => {}}
        onGroupingChange={() => {}}
        onPageChange={() => {}}
        onPageSizeChange={() => {}}
        onSortChange={() => {}}
        onViewChange={() => {}}
        page={{ count: 2, number: 1, size: 100, total: 150 }}
        sort={undefined}
        views={[]}
      />,
    );

    const names = screen
      .getAllByRole("group")
      .map((group) => group.getAttribute("aria-label"));

    expect(names.indexOf("Page")).toBe(names.indexOf("Saved view") + 1);
    expect(names.indexOf("Select")).toBe(names.indexOf("Page") + 1);
    expect(names.indexOf("Select")).toBeLessThan(names.indexOf("Group"));
  });

  describe("folding", () => {
    function renderFolded(
      fold: string | undefined,
      onFoldChange?: (fold: string | undefined) => void,
    ): void {
      renderWithCatalog(
        <QueryBar
          facets={FACETS}
          filter={undefined}
          fold={fold}
          grouping={[]}
          layout="table"
          onColumnsChange={() => {}}
          onFilterChange={() => {}}
          onFoldChange={onFoldChange}
          onGroupingChange={() => {}}
          onPageChange={() => {}}
          onPageSizeChange={() => {}}
          onSortChange={() => {}}
          onViewChange={() => {}}
          sort={undefined}
          views={[]}
        />,
      );
    }

    it("folds the strips the link names, and no others", () => {
      renderFolded("select,sort", vi.fn<(fold: string | undefined) => void>());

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
      const onFoldChange = vi.fn<(fold: string | undefined) => void>();

      renderFolded("select", onFoldChange);
      fireEvent.click(
        within(screen.getByRole("group", { name: "Sort" })).getByRole(
          "button",
          {
            name: "Tags options",
          },
        ),
      );
      fireEvent.click(await screen.findByRole("menuitem", { name: "Fold" }));

      expect(onFoldChange).toHaveBeenCalledWith("select,sort");
    });

    it("writes the link without a strip once it is unfolded, and drops it when none is left", () => {
      const onFoldChange = vi.fn<(fold: string | undefined) => void>();

      renderFolded("select", onFoldChange);
      fireEvent.click(screen.getByRole("button", { name: /3 Facets/u }));

      expect(onFoldChange).toHaveBeenCalledWith(undefined);
    });

    it("folds nothing when the link cannot be written", () => {
      renderFolded("select");

      expect(screen.queryByTestId("strip-fold-button")).toBeNull();
    });
  });
});
