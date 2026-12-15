import { useCallback } from "react";

import { useCharts } from "../../../../hooks/use-charts/use-charts";
import { retryLevels } from "../../../../hooks/use-layout-metric-groups/use-layout-metric-groups.utilities";
import { useMetricCompact } from "../../../../hooks/use-metric-compact/use-metric-compact";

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
  const { grouped, levels, metrics, read } = data;

  // 🪝 Hooks
  const chartTools = useCharts();
  const { formatMetricValueCompact } = useMetricCompact();
  const { charts, notice } = useChartList({
    chartTools,
    formatMetricValueCompact,
    grouped,
    levels,
    metrics,
    properties: options,
    read,
  });

  // 🏗 Setup

  const { expanded } = grouped;
  // A retry asks the whole set again, and what did not load of the groups.
  const refetch = useCallback((): void => {
    read.refetch();
    retryLevels(levels, expanded);
  }, [expanded, levels, read]);

  // 💪 Handlers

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
