import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  readServedApi,
  serveCalendarApi,
} from "../../../../../testing/calendar/calendar-api/calendar-api";
import {
  CATALOG,
  MetricCatalogFixture,
} from "../../../../../testing/metrics/metric-catalog";
import {
  EMPTY_CATALOG,
  MetricCatalogContext,
} from "../../../metric-catalog-provider/metric-catalog-provider.constants";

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
    filter: undefined,
    grouping: [{ field: "tag:body" }],
    layout,
    onNavigationChange: vi.fn<() => void>(),
    sort: undefined,
    timeZone: "America/New_York",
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

    const { rerender } = render(renderMetrics(createProperties("charts")));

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

  it("measures each layout's default metrics, without comparing, when it is given none", async () => {
    expect.hasAssertions();

    serveCalendarApi();
    render(renderMetrics(createProperties("totals")));

    await waitFor(() => {
      expect(readServedApi().requests.metrics).toHaveLength(1);
    });

    const [request] = readServedApi().requests.metrics;

    expect(request?.metrics).toStrictEqual([...CATALOG.defaults.totals]);
    expect(request?.metrics).toContain("average-duration");
    expect(request?.compareToPrevious).toBe(false);
  });

  it("measures the metrics it is given, and compares when asked", async () => {
    expect.hasAssertions();

    serveCalendarApi();
    render(
      renderMetrics(
        createProperties("charts", {
          compare: true,
          metrics: ["progressive-events"],
        }),
      ),
    );

    await waitFor(() => {
      expect(readServedApi().requests.metrics).toHaveLength(1);
    });

    expect(readServedApi().requests.metrics[0]).toMatchObject({
      compareToPrevious: true,
      metrics: ["progressive-events"],
    });
  });

  it("asks for no metrics, and shows a skeleton, until the catalog is read", () => {
    serveCalendarApi();
    renderBefore("loading");

    expect(
      screen.getByTestId("metrics-pending").getAttribute("aria-busy"),
    ).toBe("true");
    expect(screen.queryByTestId("layout-database-charts")).toBeNull();
    expect(readServedApi().requests.metrics).toHaveLength(0);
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
