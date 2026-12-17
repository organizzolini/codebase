import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  readServedApi,
  serveCalendarApi,
} from "../../../../testing/calendar/calendar-api";
import { createLoadedMetrics } from "../../../../testing/metrics/loaded-metrics";

import { useLayoutMetrics } from "./use-layout-metrics";

import type { UseLayoutMetricsOptions } from "./use-layout-metrics.types";

function createOptions(
  change: Partial<UseLayoutMetricsOptions> = {},
): UseLayoutMetricsOptions {
  return {
    anchor: new Date("2026-03-01T12:00:00.000Z"),
    compare: false,
    filter: undefined,
    grouping: [{ field: "tag:body" }, { field: "tag:zodiac" }],
    loadedMetrics: createLoadedMetrics(),
    onNavigationChange: vi.fn<() => void>(),
    sort: undefined,
    timeZone: "America/New_York",
    ...change,
  };
}

describe(useLayoutMetrics, () => {
  it("returns its result", () => {
    serveCalendarApi();

    const loaded = createLoadedMetrics({
      metrics: ["unique-names"],
      readMetrics: ["unique-names", "events"],
    });
    const { result } = renderHook(() =>
      useLayoutMetrics(createOptions({ loadedMetrics: loaded })),
    );

    expect(result.current).toStrictEqual({
      data: loaded.data,
      days: loaded.days,
      metrics: ["unique-names"],
      readMetrics: ["unique-names", "events"],
      status: "ready",
    });
    expect(readServedApi().requests.metrics).toHaveLength(0);
  });

  it("is loading, with the days to measure and no metrics, until the load lands", () => {
    serveCalendarApi();

    const { result } = renderHook(() =>
      useLayoutMetrics({
        ...createOptions({ loadedMetrics: null }),
        lastDay: "2026-03-07",
      }),
    );

    expect(result.current).toStrictEqual({
      data: undefined,
      days: ["2026-03-01", "2026-03-07"],
      metrics: [],
      readMetrics: [],
      status: "loading",
    });
  });

  it("reports the toolbar's navigation by days", () => {
    serveCalendarApi();

    const options = createOptions();

    renderHook(() => useLayoutMetrics(options));

    expect(options.onNavigationChange).toHaveBeenCalledWith(
      expect.objectContaining({ title: "2026-03-01 – 2026-03-31" }),
    );
  });
});
