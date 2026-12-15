import { act, renderHook, waitFor } from "@testing-library/react";
import { createElement, use, useMemo } from "react";
import { describe, expect, it, vi } from "vitest";

import { serveCalendarApi } from "../../../../../../../../../testing/calendar/calendar-api";
import { MetricCatalogFixture } from "../../../../../../../../../testing/metrics/metric-catalog";
import { LayoutGroupsContext } from "../../../../../../../layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.constants";
import { LayoutGroupsProvider } from "../../../../../../../layout-groups-provider/layout-groups-provider";
import { useLayoutMetricGroups } from "../../../../hooks/use-layout-metric-groups/use-layout-metric-groups";
import { useLayoutMetrics } from "../../../../hooks/use-layout-metrics/use-layout-metrics";
import { useMetricCatalog } from "../../../../hooks/use-metric-catalog/use-metric-catalog";
import { useChartParts } from "../use-chart-parts/use-chart-parts";

import { useLayoutDatabaseCharts } from "./use-layout-database-charts";

import type { MetricLayoutProperties } from "../../../../layout-database-metrics.types";
import type { UseLayoutDatabaseChartsResult } from "./use-layout-database-charts.types";
import type { ReactNode } from "react";

function createOptions(
  change: Partial<MetricLayoutProperties> = {},
): MetricLayoutProperties {
  return {
    anchor: new Date("2026-03-01T12:00:00.000Z"),
    compare: false,
    filter: undefined,
    grouping: [{ field: "tag:body" }, { field: "tag:body" }],
    metrics: ["events", "unique-names"],
    onNavigationChange: vi.fn<() => void>(),
    sort: undefined,
    timeZone: "America/New_York",
    ...change,
  };
}

/** The charts as the layout composes them: its hooks' results passed down. */
function useLayout(
  options: Readonly<MetricLayoutProperties>,
): UseLayoutDatabaseChartsResult {
  const parts = useChartParts();
  const { catalog } = useMetricCatalog();
  const { listChartMetrics } = parts;
  const metrics = useMemo(
    () => listChartMetrics(catalog, options.metrics),
    [catalog, options.metrics, listChartMetrics],
  );
  const read = useLayoutMetrics({ ...options, metrics });
  const groups = useLayoutMetricGroups(read.data, {
    rootsUntilTouched: true,
    sort: options.sort,
  });

  return useLayoutDatabaseCharts({ ...options, groups, metrics, parts, read });
}

function wrapper({ children }: { children: ReactNode }): ReactNode {
  return createElement(
    MetricCatalogFixture,
    null,
    createElement(LayoutGroupsProvider, null, children),
  );
}

describe(useLayoutDatabaseCharts, () => {
  it("returns its result", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const { result: parts } = renderHook(
      () => {
        const chartParts = useChartParts();
        const { catalog } = useMetricCatalog();
        const metrics = chartParts.listChartMetrics(catalog, options.metrics);
        const read = useLayoutMetrics({ ...options, metrics });
        const groups = useLayoutMetricGroups(read.data, {
          rootsUntilTouched: true,
          sort: options.sort,
        });

        return { chartParts, groups, metrics, read };
      },
      { wrapper: MetricCatalogFixture },
    );

    await waitFor(() => {
      expect(parts.current.read.status).toBe("ready");
    });

    const { result } = renderHook(
      () =>
        useLayoutDatabaseCharts({
          ...options,
          groups: parts.current.groups,
          metrics: parts.current.metrics,
          parts: parts.current.chartParts,
          read: parts.current.read,
        }),
      { wrapper },
    );

    expect(result.current).toStrictEqual({
      charts: expect.any(Array) as unknown[],
      error: undefined,
      notice: undefined,
      open: expect.any(Function) as () => void,
      refetch: expect.any(Function) as () => void,
      status: "ready",
      toggle: expect.any(Function) as () => void,
    });
  });

  it("returns its result while loading", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const { result } = renderHook(() => useLayout(options), {
      wrapper: MetricCatalogFixture,
    });

    expect(result.current).toStrictEqual({
      charts: expect.any(Array) as unknown[],
      error: undefined,
      notice: "loading",
      open: expect.any(Function) as () => void,
      refetch: expect.any(Function) as () => void,
      status: "loading",
      toggle: expect.any(Function) as () => void,
    });

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });
  });

  it("gives a chart of bars for each metric, the top-level groups first", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const { result } = renderHook(() => useLayout(options), {
      wrapper: MetricCatalogFixture,
    });

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    expect(result.current.notice).toBeUndefined();
    expect(
      result.current.charts.map((chart) => chart.metric.slug),
    ).toStrictEqual(["events", "unique-names"]);
    expect(
      result.current.charts[0]?.bars.map((bar) => bar.label),
    ).toStrictEqual(["Alpha", "Beta"]);
  });

  it("replaces a bar with its subgroups once the group is toggled", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const { result } = renderHook(() => useLayout(options), {
      wrapper: MetricCatalogFixture,
    });

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    act(() => {
      result.current.toggle("/0:beta");
    });

    expect(result.current.charts[0]?.bars.map((bar) => bar.id)).toStrictEqual([
      "/0:alpha",
      "/0:beta/1:one",
      "/0:beta/1:two",
    ]);
  });

  it("cycles a metric's sort only when the layout can change the sorts", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const onSortChange = vi.fn<() => void>();
    const { result } = renderHook(
      () => useLayout(createOptions({ onSortChange })),
      { wrapper: MetricCatalogFixture },
    );

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    result.current.charts[0]?.onSort?.();

    expect(onSortChange).toHaveBeenCalledWith([
      expect.objectContaining({ sortDirection: "ASC" }),
    ]);

    const without = renderHook(() => useLayout(createOptions()), {
      wrapper: MetricCatalogFixture,
    });

    await waitFor(() => {
      expect(without.result.current.status).toBe("ready");
    });

    expect(without.result.current.charts[0]?.onSort).toBeUndefined();
  });

  it("shares the groups it opens with the page's other layouts", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const { result } = renderHook(
      () => ({ charts: useLayout(options), shared: use(LayoutGroupsContext) }),
      { wrapper },
    );

    await waitFor(() => {
      expect(result.current.charts.status).toBe("ready");
    });

    act(() => {
      result.current.charts.toggle("/0:beta");
    });

    expect([...result.current.shared.state.expanded]).toStrictEqual([
      "/0:beta",
    ]);

    act(() => {
      result.current.charts.toggle("/0:beta");
    });

    expect(result.current.shared.state.expanded.size).toBe(0);
  });
});
