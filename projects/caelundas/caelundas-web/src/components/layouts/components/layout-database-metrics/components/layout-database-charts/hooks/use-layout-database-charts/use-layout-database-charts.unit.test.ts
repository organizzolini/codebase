import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveCalendarApi } from "../../../../../../../../../testing/calendar/calendar-api";
import { MetricCatalogFixture } from "../../../../../../../../../testing/metrics/metric-catalog";

import { useLayoutDatabaseCharts } from "./use-layout-database-charts";

import type { UseLayoutDatabaseChartsOptions } from "./use-layout-database-charts.types";

function createOptions(
  change: Partial<UseLayoutDatabaseChartsOptions> = {},
): UseLayoutDatabaseChartsOptions {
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

describe(useLayoutDatabaseCharts, () => {
  it("returns its result", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const { result } = renderHook(() => useLayoutDatabaseCharts(options), {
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
    const { result } = renderHook(() => useLayoutDatabaseCharts(options), {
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
    const { result } = renderHook(() => useLayoutDatabaseCharts(options), {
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
      () => useLayoutDatabaseCharts(createOptions({ onSortChange })),
      { wrapper: MetricCatalogFixture },
    );

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    result.current.charts[0]?.onSort?.();

    expect(onSortChange).toHaveBeenCalledWith([
      expect.objectContaining({ sortDirection: "ASC" }),
    ]);

    const without = renderHook(() => useLayoutDatabaseCharts(createOptions()), {
      wrapper: MetricCatalogFixture,
    });

    await waitFor(() => {
      expect(without.result.current.status).toBe("ready");
    });

    expect(without.result.current.charts[0]?.onSort).toBeUndefined();
  });
});
