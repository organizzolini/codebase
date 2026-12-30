import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createQueryWrapper } from "../../../../../../../testing/api/query-client";
import { serveCalendarApi } from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import { lastWritten } from "../../../../../../../testing/calendar/calendar-event-query";
import {
  createLoadedMetrics,
  createLoadedPair,
  createMetricLayout,
  loadMetricLayout,
} from "../../../../../../../testing/metrics/loaded-metrics";
import { renderWithCatalog } from "../../../../../../../testing/metrics/metric-catalog";

import { LayoutDatabaseCharts } from "./layout-database-charts";

import type { SortingFacetInput } from "../../../../../../graphql/generated/operations";
import type { SortWrite } from "../../../../../calendar-frame/events-api.types";
import type { MetricLayoutProperties } from "../../layout-database-metrics.types";

/** The layout of both metrics, with the tree the load reads for it. */
async function createLoadedProperties(
  change: Partial<MetricLayoutProperties> = {},
): ReturnType<typeof loadMetricLayout> {
  return loadMetricLayout({
    className: "charts",
    loadedMetrics: createLoadedPair(),
    ...change,
  });
}

// Until a group opens, only the top-level group shows: 2026, and its months once it opens.
describe(LayoutDatabaseCharts, () => {
  it("draws a chart for each metric with a bar for each group shown", async () => {
    expect.hasAssertions();

    serveCalendarApi();
    renderWithCatalog(
      <LayoutDatabaseCharts {...await createLoadedProperties()} />,
    );

    await screen.findAllByRole("button", { name: "2026: 4" });

    expect(screen.getAllByTestId("metric-chart")).toHaveLength(2);
    expect(screen.getByRole("heading", { name: "Events" })).toBeDefined();
    expect(screen.queryByText(/Total/)).toBeNull();
    expect(screen.getAllByRole("button", { name: "2026: 4" })).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "March 2026: 3" })).toBeNull();
    expect(screen.getByTestId("layout-database-charts").className).toContain(
      "charts",
    );
  });

  it("draws a column chart for each metric", async () => {
    expect.hasAssertions();

    serveCalendarApi();
    renderWithCatalog(
      <LayoutDatabaseCharts {...await createLoadedProperties()} />,
    );

    await screen.findAllByRole("button", { name: "2026: 4" });

    expect(document.querySelectorAll("[data-slot='chart']")).toHaveLength(2);
  });

  it("replaces a bar with its subgroups when opened, and back when one is closed", async () => {
    expect.hasAssertions();

    serveCalendarApi();
    renderWithCatalog(
      <LayoutDatabaseCharts {...await createLoadedProperties()} />,
    );

    const [firstBar] = await screen.findAllByRole("button", {
      name: "2026: 4",
    });

    fireEvent.click(firstBar ?? document.body);

    await waitFor(() => {
      expect(screen.queryAllByRole("button", { name: "2026: 4" })).toHaveLength(
        0,
      );
    });

    const marchBars = screen.getAllByRole("button", { name: "March 2026: 3" });

    expect(marchBars).toHaveLength(2);

    fireEvent.click(marchBars[0] ?? document.body);

    await screen.findAllByRole("button", { name: "2026: 4" });
  });

  it("shows each metric's icon beside its name", async () => {
    expect.hasAssertions();

    serveCalendarApi();
    renderWithCatalog(
      <LayoutDatabaseCharts {...await createLoadedProperties()} />,
    );

    await screen.findAllByRole("button", { name: "2026: 4" });

    for (const heading of screen.getAllByRole("heading", { level: 3 })) {
      expect(within(heading).getByTestId("attribute-icon")).toBeDefined();
    }
  });

  it("has no sort buttons without a way to change the sorts", async () => {
    expect.hasAssertions();

    serveCalendarApi();
    renderWithCatalog(
      <LayoutDatabaseCharts {...await createLoadedProperties()} />,
    );

    await screen.findAllByRole("button", { name: "2026: 4" });

    expect(screen.queryAllByTestId("chart-sort-button")).toHaveLength(0);
  });

  it("appends a sort by a metric, turns it descending, then removes it", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const onSortChange = vi.fn<SortWrite>();
    const ascending: SortingFacetInput = {
      field: "events",
      order: "ASCENDING",
    };
    const name: SortingFacetInput = { field: "name", order: "DESCENDING" };
    const sorted = await createLoadedProperties({ onSortChange });
    const { rerender } = renderWithCatalog(
      <LayoutDatabaseCharts
        {...sorted}
        sort={[name]}
      />,
    );

    await screen.findAllByRole("button", { name: "2026: 4" });
    fireEvent.click(
      screen.getByRole("button", { name: "Sort by Events: not sorted" }),
    );

    expect(lastWritten(onSortChange, [name])).toStrictEqual([
      "events",
      [name, ascending],
    ]);

    rerender(
      <LayoutDatabaseCharts
        {...sorted}
        sort={[name, ascending]}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Sort by Events: ascending" }),
    );

    expect(lastWritten(onSortChange, [name, ascending])).toStrictEqual([
      "events",
      [name, { ...ascending, order: "DESCENDING" }],
    ]);

    rerender(
      <LayoutDatabaseCharts
        {...sorted}
        sort={[name, { ...ascending, order: "DESCENDING" }]}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Sort by Events: descending" }),
    );

    expect(
      lastWritten(onSortChange, [name, { ...ascending, order: "DESCENDING" }]),
    ).toStrictEqual(["events", [name]]);
  });

  it("colors the groups it is given colors for", async () => {
    expect.hasAssertions();

    serveCalendarApi();
    renderWithCatalog(
      <LayoutDatabaseCharts
        {...await createLoadedProperties({
          groupColors: new Map([["year-2026", "rgb(255, 0, 0)"]]),
        })}
      />,
    );

    await expect(
      screen.findAllByRole("button", { name: "2026: 4" }),
    ).resolves.toHaveLength(2);
  });

  it("writes a dash for a metric the last answer lacks, without a class name", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const { className: _className, ...properties } =
      await createLoadedProperties();
    const { rerender } = renderWithCatalog(
      <LayoutDatabaseCharts {...properties} />,
    );

    await screen.findAllByRole("button", { name: "2026: 4" });

    rerender(
      <LayoutDatabaseCharts
        {...properties}
        loadedMetrics={createLoadedMetrics({
          metrics: ["progressive-events"],
          readMetrics: ["progressive-events"],
        })}
      />,
    );

    expect(screen.getByRole("button", { name: "2026: –" })).toBeDefined();
  });

  it("applies its class name", async () => {
    serveCalendarApi();
    render(
      <LayoutDatabaseCharts
        {...await createLoadedProperties()}
        className="layout-database-charts"
      />,
      { wrapper: createQueryWrapper() },
    );

    expect(screen.getByTestId("layout-database-charts").className).toBe(
      "layout-database-charts",
    );
  });

  it("says there is nothing to chart without a group", () => {
    serveCalendarApi();
    renderWithCatalog(
      <LayoutDatabaseCharts
        {...createMetricLayout({ grouping: { facets: [] } })}
      />,
    );

    expect(screen.getByText("Nothing to chart")).toBeDefined();
  });

  it("hands the toolbar its navigation by the days of the load", async () => {
    serveCalendarApi();

    const properties = await createLoadedProperties();

    renderWithCatalog(<LayoutDatabaseCharts {...properties} />);

    expect(properties.onNavigationChange).toHaveBeenCalledWith(
      expect.objectContaining({ title: "2026-03-01 – 2026-03-31" }),
    );
  });
});
