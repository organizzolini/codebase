import { useCharts } from "../../../../hooks/use-charts/use-charts";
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
  const { grouped, levels, read } = data;

  // 🪝 Hooks
  const chartTools = useCharts();
  const { formatMetricValueCompact } = useMetricCompact();
  const { charts, isEmpty } = useChartList({
    chartTools,
    formatMetricValueCompact,
    grouped,
    properties: options,
    read,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    charts,
    isEmpty,
    open: grouped.open,
    readError: levels.error,
    toggle: grouped.toggle,
  };
}
