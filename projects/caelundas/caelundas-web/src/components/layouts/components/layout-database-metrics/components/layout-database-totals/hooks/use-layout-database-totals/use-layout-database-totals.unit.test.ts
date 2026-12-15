import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveCalendarApi } from "../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import { MetricCatalogFixture } from "../../../../../../../../../testing/metrics/metric-catalog";
import { useGroupLevels } from "../../../../../../../layout-groups-provider/hooks/use-group-levels/use-group-levels";
import { useLayoutOpen } from "../../../../../../../layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useLayoutSync } from "../../../../../../../layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { useLayoutMetricGroups } from "../../../../hooks/use-layout-metric-groups/use-layout-metric-groups";
import { useLayoutMetrics } from "../../../../hooks/use-layout-metrics/use-layout-metrics";
import { toMetricQuery } from "../../../../hooks/use-layout-metrics/use-layout-metrics.utilities";

import { useLayoutDatabaseTotals } from "./use-layout-database-totals";

import type { UseLayoutMetricsOptions } from "../../../../hooks/use-layout-metrics/use-layout-metrics.types";
import type { UseLayoutDatabaseTotalsData } from "./use-layout-database-totals.types";

function createOptions(): UseLayoutMetricsOptions {
  return {
    anchor: new Date("2026-03-01T12:00:00.000Z"),
    compare: false,
    filter: undefined,
    grouping: [{ field: "year" }, { field: "month" }],
    metrics: ["events"],
    onNavigationChange: vi.fn<() => void>(),
    sort: undefined,
    timeZone: "America/New_York",
  };
}

/** What the layout's component reads and hands down, in its order. */
function useData(
  options: UseLayoutMetricsOptions,
): UseLayoutDatabaseTotalsData {
  const open = useLayoutOpen();
  const read = useLayoutMetrics(options);
  const query = toMetricQuery({ ...options, ...read });
  const levels = useGroupLevels(query, open.state.expanded, open.prune);

  useLayoutSync({ levels, open, query });

  const grouped = useLayoutMetricGroups(levels, {
    open,
    sort: options.sort,
  });

  return { grouped, levels, read };
}

describe(useLayoutDatabaseTotals, () => {
  it("returns its result", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const { result } = renderHook(
      () => useLayoutDatabaseTotals(useData(options)),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    expect(result.current).toStrictEqual({
      cards: [],
      data: undefined,
      error: undefined,
      expanded: new Set<string>(),
      groups: [],
      isLoading: true,
      readError: null,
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
    const { result } = renderHook(
      () => useLayoutDatabaseTotals(useData(options)),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    await waitFor(() => {
      expect(result.current.cards).toHaveLength(1);
    });

    expect(result.current.cards[0]?.metric.slug).toBe("events");

    await waitFor(() => {
      expect(result.current.groups.map((group) => group.id)).toStrictEqual([
        "/0:2026",
      ]);
    });

    expect(result.current.expanded.size).toBe(0);
  });

  it("opens a group by its id", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const { result } = renderHook(
      () => useLayoutDatabaseTotals(useData(options)),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    await waitFor(() => {
      expect(result.current.groups).toHaveLength(1);
    });

    act(() => {
      result.current.toggle("/0:2026");
    });

    expect([...result.current.expanded]).toStrictEqual(["/0:2026"]);

    await waitFor(() => {
      expect(result.current.groups[0]?.children?.length).toBeGreaterThan(0);
    });
  });
});
