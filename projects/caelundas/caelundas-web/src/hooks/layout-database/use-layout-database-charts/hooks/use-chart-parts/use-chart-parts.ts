import { useCharts } from "../../../use-charts/use-charts";
import { useMetricCompact } from "../../../use-metric-compact/use-metric-compact";
import { useMetricOptions } from "../../../use-metric-options/use-metric-options";

import type { UseChartPartsResult } from "./use-chart-parts.types";

// 🧩 Hook

/**
 * Gathers what the charts layout draws from: bars, group colors, sorts, notice, compact values and metric list.
 */
export function useChartParts(): UseChartPartsResult {
  // 🪝 Hooks
  const { formatMetricValueCompact } = useMetricCompact();
  const { listChartMetrics } = useMetricOptions();
  const {
    buildChartBars,
    colorMetricGroups,
    cycleMetricSort,
    findChartsNotice,
    findMetricSortDirection,
  } = useCharts();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    buildChartBars,
    colorMetricGroups,
    cycleMetricSort,
    findChartsNotice,
    findMetricSortDirection,
    formatMetricValueCompact,
    listChartMetrics,
  };
}
