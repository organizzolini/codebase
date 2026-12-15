import { act, renderHook, waitFor } from "@testing-library/react";
import { createElement, use } from "react";
import { describe, expect, it, vi } from "vitest";

import { serveCalendarApi } from "../../../../../../../../../testing/calendar/calendar-api";
import { MetricCatalogFixture } from "../../../../../../../../../testing/metrics/metric-catalog";
import { LayoutGroupsContext } from "../../../../../../../layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.constants";
import { LayoutGroupsProvider } from "../../../../../../../layout-groups-provider/layout-groups-provider";
import { useLayoutMetricGroups } from "../../../../hooks/use-layout-metric-groups/use-layout-metric-groups";
import { useLayoutMetrics } from "../../../../hooks/use-layout-metrics/use-layout-metrics";

import { useLayoutDatabaseTotals } from "./use-layout-database-totals";

import type { MetricLayoutProperties } from "../../../../layout-database-metrics.types";
import type { UseLayoutDatabaseTotalsResult } from "./use-layout-database-totals.types";
import type { ReactNode } from "react";

function createOptions(): MetricLayoutProperties {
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

/** The totals as the layout composes them: its hooks' results passed down. */
function useLayout(
  options: Readonly<MetricLayoutProperties>,
): UseLayoutDatabaseTotalsResult {
  const read = useLayoutMetrics(options);
  const groups = useLayoutMetricGroups(read.data, {
    rootsUntilTouched: true,
    sort: options.sort,
  });

  return useLayoutDatabaseTotals({ ...options, groups, read });
}

function wrapper({ children }: { children: ReactNode }): ReactNode {
  return createElement(
    MetricCatalogFixture,
    null,
    createElement(LayoutGroupsProvider, null, children),
  );
}

describe(useLayoutDatabaseTotals, () => {
  it("returns its result", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const { result: parts } = renderHook(
      () => {
        const read = useLayoutMetrics(options);
        const groups = useLayoutMetricGroups(read.data, {
          rootsUntilTouched: true,
          sort: options.sort,
        });

        return { groups, read };
      },
      { wrapper: MetricCatalogFixture },
    );

    await waitFor(() => {
      expect(parts.current.read.status).toBe("ready");
    });

    const { result } = renderHook(
      () =>
        useLayoutDatabaseTotals({
          ...options,
          groups: parts.current.groups,
          read: parts.current.read,
        }),
      { wrapper },
    );

    expect(result.current).toStrictEqual({
      cards: expect.any(Array) as unknown[],
      data: expect.anything(),
      error: undefined,
      expanded: new Set<string>(),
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
    const { result } = renderHook(() => useLayout(options), {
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
    const { result } = renderHook(() => useLayout(options), {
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

  it("shares the groups it opens with the page's other layouts", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const { result } = renderHook(
      () => ({ shared: use(LayoutGroupsContext), totals: useLayout(options) }),
      { wrapper },
    );

    await waitFor(() => {
      expect(result.current.totals.status).toBe("ready");
    });

    act(() => {
      result.current.totals.toggle("/0:beta");
    });

    expect([...result.current.shared.state.expanded]).toStrictEqual([
      "/0:beta",
    ]);

    act(() => {
      result.current.totals.toggle("/0:beta");
    });

    expect(result.current.shared.state.expanded.size).toBe(0);
  });
});
