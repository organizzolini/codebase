import { vi } from "vitest";

import { useGroupLevels } from "../../src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels";
import { useLayoutOpen } from "../../src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useLayoutSync } from "../../src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { useLayoutMetricGroups } from "../../src/components/layouts/components/layout-database-metrics/hooks/use-layout-metric-groups/use-layout-metric-groups";
import { readMetricTree } from "../calendar/calendar-api/calendar-group-tree";

import type { GroupTree } from "../../src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type { UseLayoutDatabaseTotalsData } from "../../src/components/layouts/components/layout-database-metrics/components/layout-database-totals/hooks/use-layout-database-totals/use-layout-database-totals.types";
import type { LoadedMetrics } from "../../src/components/layouts/components/layout-database-metrics/hooks/use-metric-values/calendar-metrics.types";
import type {
  MetricLayoutOptions,
  MetricLayoutProperties,
} from "../../src/components/layouts/components/layout-database-metrics/layout-database-metrics.types";

/**
 * The metrics a load read for the events metric over March 2026, as the mocked API answers; any part can change.
 */
export function createLoadedMetrics(
  change: Partial<LoadedMetrics> = {},
): LoadedMetrics {
  return {
    data: {
      timezone: "America/New_York",
      total: [{ metric: "events", previous: null, value: 10 }],
    },
    days: ["2026-03-01", "2026-03-31"],
    metrics: ["events"],
    readMetrics: ["events"],
    ...change,
  };
}

/**
 * The metrics a load read for events and unique names, with the values of the period before.
 */
export function createLoadedPair(
  previousEvents: null | number = null,
  previousNames: null | number = null,
): LoadedMetrics {
  return createLoadedMetrics({
    data: {
      timezone: "America/New_York",
      total: [
        { metric: "events", previous: previousEvents, value: 10 },
        { metric: "unique-names", previous: previousNames, value: 20 },
      ],
    },
    metrics: ["events", "unique-names"],
    readMetrics: ["events", "unique-names"],
  });
}

/**
 * A metric layout's properties over March 2026 by year and month, before its tree lands.
 */
export function createMetricLayout(
  change: Partial<MetricLayoutProperties> = {},
): MetricLayoutProperties {
  return {
    anchor: new Date("2026-03-01T12:00:00.000Z"),
    compare: false,
    grouping: { levels: ["year", "month"] },
    loadedMetrics: createLoadedMetrics(),
    onNavigationChange: vi.fn<() => void>(),
    sort: undefined,
    timeZone: "America/New_York",
    tree: null,
    ...change,
  };
}

/**
 * Those properties with the tree the load reads for them; serve the API first.
 */
export async function loadMetricLayout(
  change: Partial<MetricLayoutProperties> = {},
): Promise<MetricLayoutProperties & { tree: GroupTree }> {
  const layout = createMetricLayout(change);

  return { ...layout, tree: await readMetricTree(layout) };
}

/**
 * What a metric layout's component reads and hands down, in its order.
 */
export function useMetricLayoutData(
  options: MetricLayoutOptions & { tree: GroupTree },
): UseLayoutDatabaseTotalsData {
  const { loadedMetrics, sort, tree } = options;
  const open = useLayoutOpen();
  const levels = useGroupLevels(tree, open.read, open.prune);

  useLayoutSync({ levels, open, query: tree.query });

  const grouped = useLayoutMetricGroups(levels, { open, sort });

  return { grouped, levels, read: loadedMetrics };
}
