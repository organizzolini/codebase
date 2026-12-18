import type { LoadedMetrics } from "../../../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/calendar-metrics.types";
import type { UseChartsResult } from "../../../../../../hooks/use-charts/use-charts.types";
import type { UseLayoutMetricGroupsResult } from "../../../../../../hooks/use-layout-metric-groups/use-layout-metric-groups.types";
import type { UseMetricCompactResult } from "../../../../../../hooks/use-metric-compact/use-metric-compact.types";
import type {
  LayoutChart,
  UseLayoutDatabaseChartsOptions,
} from "../../use-layout-database-charts.types";

// 🏷️ Types

/**
 * What the charts are drawn from: properties and the reads.
 */
export interface UseChartListOptions {
  /**
   * The chart's own functions, read beside this hook so the stack of a read stays shallow.
   */
  chartTools: UseChartsResult;
  /**
   * Writes a metric's value compactly, read beside this hook too.
   */
  formatMetricValueCompact: UseMetricCompactResult["formatMetricValueCompact"];
  grouped: Pick<UseLayoutMetricGroupsResult, "groups" | "rows">;
  properties: UseLayoutDatabaseChartsOptions;
  read: Pick<LoadedMetrics, "data" | "metrics">;
}

/**
 * A chart for each metric, or why none.
 */
export interface UseChartListResult {
  charts: readonly LayoutChart[];
  /**
   * Whether no group was read, so there is no chart.
   */
  isEmpty: boolean;
}
