import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { lastWritten } from "../../../../../../../../../../../testing/calendar/calendar-event-query";
import { createLoadedMetrics } from "../../../../../../../../../../../testing/metrics/loaded-metrics";
import { MetricCatalogFixture } from "../../../../../../../../../../../testing/metrics/metric-catalog";
import { useCharts } from "../../../../../../hooks/use-charts/use-charts";
import { useMetricCompact } from "../../../../../../hooks/use-metric-compact/use-metric-compact";

import { useChartList } from "./use-chart-list";

import type { SortWrite } from "../../../../../../../../../calendar-frame/events-api.types";
import type { UseChartListOptions } from "./use-chart-list.types";

function createOptions(
  change: Partial<
    Omit<UseChartListOptions, "chartTools" | "formatMetricValueCompact">
  > = {},
): Omit<UseChartListOptions, "chartTools" | "formatMetricValueCompact"> {
  return {
    grouped: { groups: [], rows: [] },
    properties: {
      anchor: new Date("2026-03-01T12:00:00.000Z"),
      compare: false,
      grouping: { facets: ["year"] },
      loadedMetrics: createLoadedMetrics(),
      onNavigationChange: vi.fn<() => void>(),
      sort: undefined,
      timeZone: "America/New_York",
      tree: null,
    },
    read: { data: createLoadedMetrics().data, metrics: ["events"] },
    ...change,
  };
}

describe(useChartList, () => {
  it("returns its result", () => {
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

    expect(result.current).toStrictEqual({
      charts: [
        expect.objectContaining({
          metric: expect.objectContaining({ slug: "events" }),
        }),
      ],
      isEmpty: true,
    });
  });

  it("draws no chart for a metric the catalog lacks, and no sort button without a way to change the sorts", () => {
    const { result } = renderHook(
      () =>
        useChartList({
          ...createOptions({
            read: {
              data: createLoadedMetrics().data,
              metrics: ["events", "no-such"],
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
    const onSortChange = vi.fn<SortWrite>();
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

    expect(lastWritten(onSortChange, [])).toStrictEqual([
      "events",
      [{ field: "events", order: "ASCENDING" }],
    ]);
  });
});
