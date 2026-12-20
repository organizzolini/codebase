import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveCalendarApi } from "../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import { readCalendarTree } from "../../../../../../../../../testing/calendar/calendar-api/calendar-group-tree";
import { createLoadedMetrics } from "../../../../../../../../../testing/metrics/loaded-metrics";
import { MetricCatalogFixture } from "../../../../../../../../../testing/metrics/metric-catalog";
import { useGroupLevels } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels";
import { useLayoutOpen } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { toMetricInputQuery } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities";
import { useLayoutSync } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { useLayoutMetricGroups } from "../../../../hooks/use-layout-metric-groups/use-layout-metric-groups";

import { useLayoutDatabaseTotals } from "./use-layout-database-totals";

import type { GroupTree } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type { MetricLayoutOptions } from "../../../../layout-database-metrics.types";
import type { UseLayoutDatabaseTotalsData } from "./use-layout-database-totals.types";

function createOptions(): MetricLayoutOptions {
  return {
    anchor: new Date("2026-03-01T12:00:00.000Z"),
    compare: false,
    grouping: [{ field: "year" }, { field: "month" }],
    loadedMetrics: createLoadedMetrics(),
    onNavigationChange: vi.fn<() => void>(),
    sort: undefined,
    timeZone: "America/New_York",
  };
}

/** The tree the load reads for the layout's options. */
async function readTree(options: MetricLayoutOptions): Promise<GroupTree> {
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
  options: MetricLayoutOptions,
  tree: GroupTree,
): UseLayoutDatabaseTotalsData {
  const open = useLayoutOpen();
  const read = options.loadedMetrics;
  const levels = useGroupLevels(tree, open.read, open.prune);

  useLayoutSync({ levels, open, query: tree.query });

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
    const tree = await readTree(options);
    const { result } = renderHook(
      () => useLayoutDatabaseTotals(useData(options, tree)),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    expect(result.current).toStrictEqual({
      cards: [expect.objectContaining({ total: expect.anything() as unknown })],
      data: createLoadedMetrics().data,
      expanded: new Set<string>(),
      groups: [expect.objectContaining({ id: "/0:year_2026" }) as unknown],
      readError: null,
      toggle: expect.any(Function) as () => void,
    });
  });

  it("pairs each total with its metric, and lists the groups with none open", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const tree = await readTree(options);
    const { result } = renderHook(
      () => useLayoutDatabaseTotals(useData(options, tree)),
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
        "/0:year_2026",
      ]);
    });

    expect(result.current.expanded.size).toBe(0);
  });

  it("opens a group by its id", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const tree = await readTree(options);
    const { result } = renderHook(
      () => useLayoutDatabaseTotals(useData(options, tree)),
      {
        wrapper: MetricCatalogFixture,
      },
    );

    await waitFor(() => {
      expect(result.current.groups).toHaveLength(1);
    });

    act(() => {
      result.current.toggle("/0:year_2026");
    });

    expect([...result.current.expanded]).toStrictEqual(["/0:year_2026"]);

    await waitFor(() => {
      expect(result.current.groups[0]?.children?.length).toBeGreaterThan(0);
    });
  });
});
