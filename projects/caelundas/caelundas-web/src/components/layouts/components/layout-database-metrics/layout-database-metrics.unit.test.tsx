import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createQueryWrapper } from "../../../../../testing/api/query-client";
import {
  readServedApi,
  serveCalendarApi,
} from "../../../../../testing/calendar/calendar-api/calendar-api";
import { readMetricTree } from "../../../../../testing/calendar/calendar-api/calendar-group-tree";
import {
  createLoadedMetrics,
  createMetricLayout,
} from "../../../../../testing/metrics/loaded-metrics";
import { MetricCatalogFixture } from "../../../../../testing/metrics/metric-catalog";

import { LayoutDatabaseMetrics } from "./layout-database-metrics";

import type { LayoutDatabaseMetricsProperties } from "./layout-database-metrics";
import type { ReactNode } from "react";

function createProperties(
  layout: "charts" | "totals",
  change: Partial<LayoutDatabaseMetricsProperties> = {},
): LayoutDatabaseMetricsProperties {
  return {
    ...createMetricLayout(),
    className: "metric-layout",
    grouping: { facets: ["body"] },
    layout,
    ...change,
  };
}

function renderMetrics(properties: LayoutDatabaseMetricsProperties): ReactNode {
  return (
    <MetricCatalogFixture>
      <LayoutDatabaseMetrics {...properties} />
    </MetricCatalogFixture>
  );
}

describe(LayoutDatabaseMetrics, () => {
  it("draws the Charts for the charts layout, and the Totals for the totals", () => {
    serveCalendarApi();

    const { rerender } = render(renderMetrics(createProperties("charts")), {
      wrapper: createQueryWrapper(),
    });

    expect(screen.getByTestId("layout-database-charts")).toBeDefined();

    rerender(renderMetrics(createProperties("totals")));

    expect(screen.getByTestId("layout-database-totals")).toBeDefined();
  });

  it("applies its class name", () => {
    serveCalendarApi();
    render(
      <LayoutDatabaseMetrics
        {...createProperties("charts")}
        className="layout-database-metrics"
      />,
      { wrapper: MetricCatalogFixture },
    );

    expect(screen.getByTestId("layout-database-metrics").className).toBe(
      "layout-database-metrics",
    );
  });

  it("draws the metrics the load read, and asks the API for none", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const loadedMetrics = createLoadedMetrics({
      metrics: ["progressive-events"],
      readMetrics: ["progressive-events"],
    });
    const tree = await readMetricTree({
      compare: false,
      grouping: { facets: ["body"] },
      loadedMetrics,
    });
    const callsBeforeRender = readServedApi().requests.calendarEvents.length;

    render(renderMetrics(createProperties("charts", { loadedMetrics, tree })), {
      wrapper: createQueryWrapper(),
    });

    await screen.findByRole("heading", { name: "Progressive events" });

    expect(screen.getAllByTestId("metric-chart")).toHaveLength(1);
    expect(readServedApi().requests.calendarEvents).toHaveLength(
      callsBeforeRender,
    );
  });

  it("shows the layout's skeleton until the load's metrics are in", () => {
    serveCalendarApi();
    render(renderMetrics(createProperties("totals", { loadedMetrics: null })), {
      wrapper: createQueryWrapper(),
    });

    expect(
      screen.getByTestId("metrics-pending").getAttribute("aria-busy"),
    ).toBe("true");
    expect(screen.queryByTestId("layout-database-totals")).toBeNull();
    expect(screen.getAllByTestId("skeleton-total-card")).toHaveLength(6);
    expect(readServedApi().requests.calendarEvents).toHaveLength(0);
  });
});
