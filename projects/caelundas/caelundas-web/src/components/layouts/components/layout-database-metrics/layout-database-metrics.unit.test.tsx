import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createQueryWrapper } from "../../../../../testing/api/query-client";
import {
  readServedApi,
  serveCalendarApi,
} from "../../../../../testing/calendar/calendar-api/calendar-api";
import { readCalendarTree } from "../../../../../testing/calendar/calendar-api/calendar-group-tree";
import { createLoadedMetrics } from "../../../../../testing/metrics/loaded-metrics";
import { MetricCatalogFixture } from "../../../../../testing/metrics/metric-catalog";
import {
  EMPTY_CATALOG,
  MetricCatalogContext,
} from "../../../calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/metric-catalog-provider.constants";
import { toMetricInputQuery } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities";

import { LayoutDatabaseMetrics } from "./layout-database-metrics";

import type { UseMetricCatalogResult } from "./hooks/use-metric-catalog/use-metric-catalog.types";
import type { LayoutDatabaseMetricsProperties } from "./layout-database-metrics";
import type { ReactNode } from "react";

function createProperties(
  layout: "charts" | "totals",
  change: Partial<LayoutDatabaseMetricsProperties> = {},
): LayoutDatabaseMetricsProperties {
  return {
    anchor: new Date("2026-03-01T12:00:00.000Z"),
    className: "metric-layout",
    grouping: [{ field: "tag:body" }],
    layout,
    loadedMetrics: createLoadedMetrics(),
    onNavigationChange: vi.fn<() => void>(),
    sort: undefined,
    timeZone: "America/New_York",
    tree: null,
    ...change,
  };
}

function renderBefore(
  status: UseMetricCatalogResult["status"],
  retry = vi.fn<() => void>(),
  layout: "charts" | "totals" = "charts",
): void {
  render(
    <MetricCatalogContext
      value={{
        catalog: EMPTY_CATALOG,
        error:
          status === "error" ? new Error("The catalog is down") : undefined,
        retry,
        status,
      }}
    >
      <LayoutDatabaseMetrics {...createProperties(layout)} />
    </MetricCatalogContext>,
    { wrapper: createQueryWrapper() },
  );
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
    const tree = await readCalendarTree(
      toMetricInputQuery({
        compare: false,
        days: loadedMetrics.days,
        filter: null,
        grouping: [{ field: "tag:body" }],
        readMetrics: loadedMetrics.readMetrics,
        sort: undefined,
      }),
    );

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

  it("shows the layout's skeleton, with the catalog read, until the load's metrics are in", () => {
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

  it("asks for no metrics, and shows a skeleton, until the catalog is read", () => {
    serveCalendarApi();
    renderBefore("loading");

    expect(
      screen.getByTestId("metrics-pending").getAttribute("aria-busy"),
    ).toBe("true");
    expect(screen.queryByTestId("layout-database-charts")).toBeNull();
    expect(readServedApi().requests.calendarEvents).toHaveLength(0);
  });

  it("draws the Charts' skeleton in the charts layout and the Totals' in the totals layout, until the catalog is read", () => {
    serveCalendarApi();
    renderBefore("loading");

    expect(screen.getAllByTestId("skeleton-chart-card")).toHaveLength(4);
    expect(screen.queryByTestId("skeleton-total-card")).toBeNull();

    cleanup();
    renderBefore("loading", undefined, "totals");

    expect(screen.getAllByTestId("skeleton-total-card")).toHaveLength(6);
    expect(screen.queryByTestId("skeleton-chart-card")).toBeNull();
  });

  it("names the loading container by what the skeleton announces, once", () => {
    serveCalendarApi();
    renderBefore("loading");

    const region = screen.getByRole("region", { name: "Loading charts" });

    expect(region).toBe(screen.getByTestId("metrics-pending"));
    expect(screen.getAllByText("Loading charts")).toHaveLength(1);
    expect(region.hasAttribute("aria-label")).toBe(false);
  });

  it("leaves a catalog that failed unnamed as a region", () => {
    serveCalendarApi();
    renderBefore("error");

    expect(screen.queryByRole("region")).toBeNull();
  });

  it("says why the catalog could not be read, and offers a retry", () => {
    const retry = vi.fn<() => void>();

    serveCalendarApi();
    renderBefore("error", retry);

    expect(screen.getByRole("alert").textContent).toContain(
      "The catalog is down",
    );

    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(retry).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("layout-database-charts")).toBeNull();
  });
});
