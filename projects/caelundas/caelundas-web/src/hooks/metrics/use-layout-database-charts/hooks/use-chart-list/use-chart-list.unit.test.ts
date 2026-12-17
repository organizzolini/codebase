import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createLoadedMetrics } from "../../../../../../testing/metrics/loaded-metrics";
import { MetricCatalogFixture } from "../../../../../../testing/metrics/metric-catalog";
import { useCharts } from "../../../use-charts/use-charts";
import { useMetricCompact } from "../../../use-metric-compact/use-metric-compact";

import { useChartList } from "./use-chart-list";

import type { UseChartListOptions } from "./use-chart-list.types";

function createOptions(
  change: Partial<
    Omit<UseChartListOptions, "chartTools" | "formatMetricValueCompact">
  > = {},
): Omit<UseChartListOptions, "chartTools" | "formatMetricValueCompact"> {
  return {
    grouped: { groups: [], hasLoaded: false, rows: [] },
    levels: { error: null, isLoading: true },
    properties: {
      anchor: new Date("2026-03-01T12:00:00.000Z"),
      compare: false,
      filter: undefined,
      grouping: [{ field: "year" }],
      loadedMetrics: createLoadedMetrics(),
      onNavigationChange: vi.fn<() => void>(),
      sort: undefined,
      timeZone: "America/New_York",
    },
    read: { data: undefined, metrics: ["events"], status: "loading" },
    ...change,
  };
}

describe(useChartList, () => {
  it("gives a chart for each metric and says it is loading while nothing was read", () => {
    const { result } = renderHook(
      () =>
        useChartList({
          ...createOptions(),
          chartTools: useCharts(),
          ...useMetricCompact(),
        }),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    expect(result.current.notice).toBe("loading");
    expect(
      result.current.charts.map((chart) => chart.metric.slug),
    ).toStrictEqual(["events"]);
  });

  it("says why it could not read the groups when none was read", () => {
    const { result } = renderHook(
      () =>
        useChartList({
          ...createOptions({
            levels: { error: new Error("down"), isLoading: false },
          }),
          chartTools: useCharts(),
          ...useMetricCompact(),
        }),
      { wrapper: MetricCatalogFixture },
    );

    expect(result.current.notice).toBe("error");
  });

  it("draws no chart for a metric the catalog lacks, and no sort button without a way to change the sorts", () => {
    const { result } = renderHook(
      () =>
        useChartList({
          ...createOptions({
            read: {
              data: undefined,
              metrics: ["events", "no-such"],
              status: "loading",
            },
          }),
          chartTools: useCharts(),
          ...useMetricCompact(),
        }),
      { wrapper: MetricCatalogFixture },
    );

    expect(result.current.charts).toHaveLength(1);
    expect(result.current.charts[0]?.onSort).toBeUndefined();
  });

  it("cycles a metric's sort when its button is clicked", () => {
    const onSortChange = vi.fn<(sort: unknown) => void>();
    const options = createOptions();
    const { result } = renderHook(
      () =>
        useChartList({
          ...options,
          chartTools: useCharts(),
          ...useMetricCompact(),
          properties: { ...options.properties, onSortChange },
        }),
      { wrapper: MetricCatalogFixture },
    );

    result.current.charts[0]?.onSort?.();

    expect(onSortChange).toHaveBeenCalledWith([
      { metric: "events", sortDirection: "ASC", sortKey: "METRIC" },
    ]);
  });
});
