import { useCharts } from "../../../../../../hooks/use-charts/use-charts";
import { useMetricCompact } from "../../../../../../hooks/use-metric-compact/use-metric-compact";
import { useMetricValues } from "../../../../../../hooks/use-metric-values/use-metric-values";

import type { UseChartPartsResult } from "./use-chart-parts.types";

// 🧩 Hook

/**
 * Gathers what the charts layout draws from: bars, group colors, sorts, notice, compact values and metric list.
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
