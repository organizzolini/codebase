import { useLayoutMetricGroups } from "../use-layout-metric-groups/use-layout-metric-groups";
import { retryLevels } from "../use-layout-metric-groups/use-layout-metric-groups.utilities";

import { useChartList } from "./hooks/use-chart-list/use-chart-list";

import type {
  UseLayoutDatabaseChartsData,
  UseLayoutDatabaseChartsOptions,
  UseLayoutDatabaseChartsResult,
} from "./use-layout-database-charts.types";

// 🧩 Hook

/**
 * Gives the charts layout a chart per metric: the bars of every group shown, colored, with the sort each metric's button cycles.
 */
export function useLayoutDatabaseCharts(
  options: UseLayoutDatabaseChartsOptions,
  data: Readonly<UseLayoutDatabaseChartsData>,
): UseLayoutDatabaseChartsResult {
  const { levels, metrics, open, read } = data;

  // 🪝 Hooks
  const grouped = useLayoutMetricGroups(levels, {
    open,
    sort: options.sort,
  });
  const { charts, notice } = useChartList({
    grouped,
    levels,
    metrics,
    properties: options,
    read,
  });

  // 🏗 Setup

  // 💪 Handlers
  // A retry asks the whole set again, and what did not load of the groups.
  const refetch = (): void => {
    read.refetch();
    retryLevels(levels, grouped.expanded);
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    charts,
    error: read.error ?? levels.error ?? undefined,
    notice,
    open: grouped.open,
    readError: levels.error,
    refetch,
    status: read.status,
    toggle: grouped.toggle,
  };
}
