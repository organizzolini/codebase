import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveCalendarApi } from "../../../../testing/calendar/calendar-api";
import { createLoadedMetrics } from "../../../../testing/metrics/loaded-metrics";
import { MetricCatalogFixture } from "../../../../testing/metrics/metric-catalog";
import { useLayoutOpen } from "../../layouts/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useLayoutSync } from "../../layouts/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { useGroupLevels } from "../../query-data/use-group-levels/use-group-levels";
import { useLayoutMetricGroups } from "../use-layout-metric-groups/use-layout-metric-groups";
import { useLayoutMetrics } from "../use-layout-metrics/use-layout-metrics";
import { toMetricQuery } from "../use-layout-metrics/use-layout-metrics.utilities";

import { useLayoutDatabaseCharts } from "./use-layout-database-charts";

import type {
  UseLayoutDatabaseChartsData,
  UseLayoutDatabaseChartsOptions,
} from "./use-layout-database-charts.types";

function createOptions(
  change: Partial<UseLayoutDatabaseChartsOptions> = {},
): UseLayoutDatabaseChartsOptions {
  return {
    anchor: new Date("2026-03-01T12:00:00.000Z"),
    compare: false,
    filter: undefined,
    grouping: [{ field: "year" }, { field: "month" }],
    loadedMetrics: createLoadedMetrics({
      data: {
        timezone: "America/New_York",
        total: [
          { metric: "events", previous: null, value: 10 },
          { metric: "unique-names", previous: null, value: 20 },
        ],
      },
      metrics: ["events", "unique-names"],
      readMetrics: ["events", "unique-names"],
    }),
    onNavigationChange: vi.fn<() => void>(),
    sort: undefined,
    timeZone: "America/New_York",
    ...change,
  };
}

/** What the layout's component reads and hands down, in its order. */
function useData(
  options: UseLayoutDatabaseChartsOptions,
): UseLayoutDatabaseChartsData {
  const open = useLayoutOpen();
  const read = useLayoutMetrics(options);
  const query = toMetricQuery({ ...options, ...read });
  const levels = useGroupLevels(query, open.state.expanded, open.prune);

  useLayoutSync({ levels, onPageChange: options.onPageChange, open, query });

  const grouped = useLayoutMetricGroups(levels, {
    open,
    sort: options.sort,
  });

  return { grouped, levels, read };
}

function withData(
  options: UseLayoutDatabaseChartsOptions,
): [UseLayoutDatabaseChartsOptions, UseLayoutDatabaseChartsData] {
  return [options, useData(options)];
}

describe(useLayoutDatabaseCharts, () => {
  it("returns its result", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const { result } = renderHook(
      () => useLayoutDatabaseCharts(options, useData(options)),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    expect(result.current).toStrictEqual({
      charts: expect.any(Array) as unknown[],
      error: undefined,
      notice: "loading",
      open: expect.any(Function) as () => void,
      readError: null,
      refetch: expect.any(Function) as () => void,
      status: "ready",
      toggle: expect.any(Function) as () => void,
    });

    await waitFor(() => {
      expect(result.current.notice).toBeUndefined();
    });
  });

  it("gives a chart of bars for each metric, the top-level groups first", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const { result } = renderHook(
      () => useLayoutDatabaseCharts(options, useData(options)),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    await waitFor(() => {
      expect(result.current.notice).toBeUndefined();
    });

    expect(
      result.current.charts.map((chart) => chart.metric.slug),
    ).toStrictEqual(["events", "unique-names"]);
    expect(
      result.current.charts[0]?.bars.map((bar) => bar.label),
    ).toStrictEqual(["2026"]);
  });

  it("draws a bar closed, then replaces it with the subgroups read once the group is toggled", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const { result } = renderHook(
      () => useLayoutDatabaseCharts(options, useData(options)),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    await waitFor(() => {
      expect(result.current.charts[0]?.bars).toHaveLength(1);
    });

    act(() => {
      result.current.toggle("/0:2026");
    });

    await waitFor(() => {
      expect(result.current.charts[0]?.bars.map((bar) => bar.id)).toContain(
        "/0:2026/1:2026-03",
      );
    });
  });

  it("cycles a metric's sort only when the layout can change the sorts", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const onSortChange = vi.fn<() => void>();
    const { result } = renderHook(
      () =>
        useLayoutDatabaseCharts(...withData(createOptions({ onSortChange }))),
      { wrapper: MetricCatalogFixture },
    );

    await waitFor(() => {
      expect(result.current.charts[0]?.bars).toHaveLength(1);
    });

    result.current.charts[0]?.onSort?.();

    expect(onSortChange).toHaveBeenCalledWith([
      expect.objectContaining({ sortDirection: "ASC" }),
    ]);

    const without = renderHook(
      () => useLayoutDatabaseCharts(...withData(createOptions())),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    await waitFor(() => {
      expect(without.result.current.charts[0]?.bars).toHaveLength(1);
    });

    expect(without.result.current.charts[0]?.onSort).toBeUndefined();
  });

  describe("retrying", () => {
    /** Retries the layout over levels that read as given, giving the levels it read. */
    async function refetchOver(
      read: Readonly<{
        loaded: readonly string[];
        retried: string[];
      }>,
    ): Promise<ReturnType<typeof vi.fn>> {
      serveCalendarApi();

      const options = createOptions();
      const expandAll = vi.fn<() => Promise<string[]>>().mockResolvedValue([]);
      const { result } = renderHook(
        () => {
          const data = useData(options);

          return useLayoutDatabaseCharts(options, {
            ...data,
            grouped: { ...data.grouped, expanded: new Set(["/0:2026"]) },
            levels: {
              ...data.levels,
              expandAll,
              pages: new Map(read.loaded.map((id) => [id, {} as never])),
              retry: vi.fn<() => string[]>().mockReturnValue(read.retried),
            },
          });
        },
        { wrapper: MetricCatalogFixture },
      );

      act(() => {
        result.current.refetch();
      });
      await waitFor(() => {
        expect(result.current.status).toBe("ready");
      });

      return expandAll;
    }

    it("reads the top level and each open level that has not loaded", async () => {
      expect.hasAssertions();

      const expandAll = await refetchOver({ loaded: [], retried: [] });

      expect(expandAll.mock.calls).toStrictEqual([
        ["", 1],
        ["/0:2026", 1],
      ]);
    });

    it("does not read an open level that has loaded again", async () => {
      expect.hasAssertions();

      const expandAll = await refetchOver({
        loaded: ["/0:2026"],
        retried: [],
      });

      expect(expandAll.mock.calls).toStrictEqual([["", 1]]);
    });

    it("does not read again the level the retry of the failed read read", async () => {
      expect.hasAssertions();

      const expandAll = await refetchOver({
        loaded: [],
        retried: ["/0:2026"],
      });

      expect(expandAll.mock.calls).toStrictEqual([["", 1]]);
    });
  });
});
