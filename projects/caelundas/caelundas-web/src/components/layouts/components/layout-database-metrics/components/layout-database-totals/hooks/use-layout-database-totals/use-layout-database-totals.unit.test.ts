import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveCalendarApi } from "../../../../../../../../../testing/calendar/calendar-api";
import { MetricCatalogFixture } from "../../../../../../../../../testing/metrics/metric-catalog";

import { useLayoutDatabaseTotals } from "./use-layout-database-totals";

import type { UseLayoutDatabaseTotalsOptions } from "./use-layout-database-totals.types";

function createOptions(): UseLayoutDatabaseTotalsOptions {
  return {
    anchor: new Date("2026-03-01T12:00:00.000Z"),
    compare: false,
    filter: undefined,
    grouping: [{ field: "tag:body" }, { field: "tag:zodiac" }],
    metrics: ["events"],
    onNavigationChange: vi.fn<() => void>(),
    sort: undefined,
    timeZone: "America/New_York",
  };
}

describe(useLayoutDatabaseTotals, () => {
  it("returns its result", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const { result } = renderHook(() => useLayoutDatabaseTotals(options), {
      wrapper: MetricCatalogFixture,
    });

    expect(result.current).toStrictEqual({
      cards: [],
      data: undefined,
      error: undefined,
      expanded: new Set<string>(),
      refetch: expect.any(Function) as () => void,
      status: "loading",
      toggle: expect.any(Function) as () => void,
    });

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });
  });

  it("pairs each total with its metric, and lists the groups with none open", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const { result } = renderHook(() => useLayoutDatabaseTotals(options), {
      wrapper: MetricCatalogFixture,
    });

    await waitFor(() => {
      expect(result.current.cards).toHaveLength(1);
    });

    expect(result.current.cards[0]?.metric.slug).toBe("events");
    expect(result.current.data?.groups.map((group) => group.id)).toStrictEqual([
      "/0:alpha",
      "/0:beta",
    ]);
    expect(result.current.expanded.size).toBe(0);
  });

  it("opens a group by its id", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const { result } = renderHook(() => useLayoutDatabaseTotals(options), {
      wrapper: MetricCatalogFixture,
    });

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    act(() => {
      result.current.toggle("/0:beta");
    });

    expect([...result.current.expanded]).toStrictEqual(["/0:beta"]);
  });
});
