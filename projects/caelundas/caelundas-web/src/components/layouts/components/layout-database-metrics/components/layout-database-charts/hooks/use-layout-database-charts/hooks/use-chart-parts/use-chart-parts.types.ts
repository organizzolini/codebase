import type { UseChartsResult } from "../../../../../../hooks/use-charts/use-charts.types";
import type { UseMetricCompactResult } from "../../../../../../hooks/use-metric-compact/use-metric-compact.types";
import type { UseMetricValuesResult } from "../../../../../../hooks/use-metric-values/use-metric-values.types";

// 🏷️ Types

/**
 * What chart parts gives.
 */
export interface UseChartPartsResult {
  /**
   * The buildChartBars of useCharts.
   */
  buildChartBars: UseChartsResult["buildChartBars"];
  /**
   * The colorMetricGroups of useCharts.
   */
  colorMetricGroups: UseChartsResult["colorMetricGroups"];
  /**
   * The cycleMetricSort of useCharts.
   */
  cycleMetricSort: UseChartsResult["cycleMetricSort"];
  /**
   * The findChartsNotice of useCharts.
   */
  findChartsNotice: UseChartsResult["findChartsNotice"];
  /**
   * The findMetricSortDirection of useCharts.
   */
  findMetricSortDirection: UseChartsResult["findMetricSortDirection"];
  /**
   * The formatMetricValueCompact of useMetricCompact.
   */
  formatMetricValueCompact: UseMetricCompactResult["formatMetricValueCompact"];
  /**
   * The listChartMetrics of useMetricValues.
   */
  listChartMetrics: UseMetricValuesResult["listChartMetrics"];
}
