import { useCharts } from "../../../use-charts/use-charts";
import { useMetricCompact } from "../../../use-metric-compact/use-metric-compact";
import { useMetricValues } from "../../../use-metric-values/use-metric-values";

import type { UseChartPartsResult } from "./use-chart-parts.types";

// 🧩 Hook

/**
 * Gives the chart parts functions.
 */
export function useChartParts(): UseChartPartsResult {
  // 🪝 Hooks
  const { formatMetricValueCompact } = useMetricCompact();
  const { listChartMetrics } = useMetricValues();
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
