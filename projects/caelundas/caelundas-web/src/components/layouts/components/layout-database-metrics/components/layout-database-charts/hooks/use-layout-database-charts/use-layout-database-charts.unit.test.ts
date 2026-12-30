import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveCalendarApi } from "../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import { readCalendarTree } from "../../../../../../../../../testing/calendar/calendar-api/calendar-group-tree";
import { lastWritten } from "../../../../../../../../../testing/calendar/calendar-event-query";
import { createLoadedMetrics } from "../../../../../../../../../testing/metrics/loaded-metrics";
import { MetricCatalogFixture } from "../../../../../../../../../testing/metrics/metric-catalog";
import { useGroupFacets } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets";
import { useLayoutOpen } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { toMetricInputQuery } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities";
import { useLayoutSync } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { useLayoutMetricGroups } from "../../../../hooks/use-layout-metric-groups/use-layout-metric-groups";

import { useLayoutDatabaseCharts } from "./use-layout-database-charts";

import type { SortWrite } from "../../../../../../../calendar-frame/events-api.types";
import type { GroupTree } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-tree.types";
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
    grouping: { facets: ["year", "month"] },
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
    tree: null,
    ...change,
  };
}

/** The tree the load reads for the layout's options. */
async function readTree(
  options: UseLayoutDatabaseChartsOptions,
): Promise<GroupTree> {
  const { days, readMetrics } = options.loadedMetrics;

  return readCalendarTree(
    toMetricInputQuery({
      compare: options.compare,
      days,
      filter: null,
      grouping: options.grouping,
      readMetrics,
      sort: options.sort,
    }),
  );
}

/** What the layout's component reads and hands down, in its order. */
function useData(
  options: UseLayoutDatabaseChartsOptions,
  tree: GroupTree,
): UseLayoutDatabaseChartsData {
  const open = useLayoutOpen();
  const read = options.loadedMetrics;
  const facets = useGroupFacets(tree, open.read, open.prune);

  useLayoutSync({ facets, open, query: tree.query });

  const grouped = useLayoutMetricGroups(facets, {
    open,
    sort: options.sort,
  });

  return { facets, grouped, read };
}

describe(useLayoutDatabaseCharts, () => {
  it("returns its result", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const tree = await readTree(options);
    const { result } = renderHook(
      () => useLayoutDatabaseCharts(options, useData(options, tree)),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    expect(result.current).toStrictEqual({
      charts: expect.any(Array) as unknown[],
      isEmpty: false,
      readError: null,
      toggle: expect.any(Function) as () => void,
    });
  });

  it("gives a chart of bars for each metric, the top-level groups first", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const tree = await readTree(options);
    const { result } = renderHook(
      () => useLayoutDatabaseCharts(options, useData(options, tree)),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    await waitFor(() => {
      expect(result.current.isEmpty).toBe(false);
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
    const tree = await readTree(options);
    const { result } = renderHook(
      () => useLayoutDatabaseCharts(options, useData(options, tree)),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    await waitFor(() => {
      expect(result.current.charts[0]?.bars).toHaveLength(1);
    });

    act(() => {
      result.current.toggle("/0:year-2026");
    });

    await waitFor(() => {
      expect(result.current.charts[0]?.bars.map((bar) => bar.id)).toContain(
        "/0:year-2026/1:month-2026-03",
      );
    });
  });

  it("cycles a metric's sort only when the layout can change the sorts", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const onSortChange = vi.fn<SortWrite>();
    const sorted = createOptions({ onSortChange });
    const plain = createOptions();
    const sortedTree = await readTree(sorted);
    const plainTree = await readTree(plain);
    const { result } = renderHook(
      () => useLayoutDatabaseCharts(sorted, useData(sorted, sortedTree)),
      { wrapper: MetricCatalogFixture },
    );

    await waitFor(() => {
      expect(result.current.charts[0]?.bars).toHaveLength(1);
    });

    result.current.charts[0]?.onSort?.();

    expect(lastWritten(onSortChange, [])[1]).toStrictEqual([
      expect.objectContaining({ order: "ASCENDING" }),
    ]);

    const without = renderHook(
      () => useLayoutDatabaseCharts(plain, useData(plain, plainTree)),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    await waitFor(() => {
      expect(without.result.current.charts[0]?.bars).toHaveLength(1);
    });

    expect(without.result.current.charts[0]?.onSort).toBeUndefined();
  });
});
