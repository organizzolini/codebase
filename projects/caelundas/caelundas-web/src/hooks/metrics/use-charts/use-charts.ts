import { useMetricValues } from "../use-metric-values/use-metric-values";

import { useChartBars } from "./hooks/use-chart-bars/use-chart-bars";
import { useChartColors } from "./hooks/use-chart-colors/use-chart-colors";
import { useChartDrawing } from "./hooks/use-chart-drawing/use-chart-drawing";
import { useChartSegments } from "./hooks/use-chart-segments/use-chart-segments";
import { useChartState } from "./hooks/use-chart-state/use-chart-state";

import type { UseChartsResult } from "./use-charts.types";

// 🧩 Hook

/**
 * Builds each chart's bars, series, paint and notice, and cycles its metric sort.
 */
export function useCharts(): UseChartsResult {
  // 🪝 Hooks
  const { colorMetricGroups } = useChartColors();
  const { findMetricValue, formatMetricChange } = useMetricValues();
  const { toSegments } = useChartSegments({ findMetricValue });
  const { buildChartBars } = useChartBars({
    findMetricValue,
    formatMetricChange,
    toSegments,
  });
  const drawing = useChartDrawing();
  const { cycleMetricSort, findChartsNotice, findMetricSortDirection } =
    useChartState();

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
    ...drawing,
  };
}
