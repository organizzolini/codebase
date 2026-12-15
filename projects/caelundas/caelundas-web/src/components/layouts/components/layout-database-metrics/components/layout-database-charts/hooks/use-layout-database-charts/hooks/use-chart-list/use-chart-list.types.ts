import type { UseGroupLevelsResult } from "../../../../../../../../../layout-groups-provider/hooks/use-group-levels/use-group-levels.types";
import type { UseChartsResult } from "../../../../../../hooks/use-charts/use-charts.types";
import type { UseLayoutMetricGroupsResult } from "../../../../../../hooks/use-layout-metric-groups/use-layout-metric-groups.types";
import type { UseLayoutMetricsResult } from "../../../../../../hooks/use-layout-metrics/use-layout-metrics.types";
import type { UseMetricCompactResult } from "../../../../../../hooks/use-metric-compact/use-metric-compact.types";
import type { ChartsNoticeKind } from "../../../../layout-database-charts.types";
import type {
  LayoutChart,
  UseLayoutDatabaseChartsOptions,
} from "../../use-layout-database-charts.types";

// 🏷️ Types

/**
 * What the charts are drawn from: properties, metrics and the reads.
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
  grouped: Pick<UseLayoutMetricGroupsResult, "groups" | "hasLoaded" | "rows">;
  levels: Pick<UseGroupLevelsResult, "error" | "isLoading">;
  metrics: readonly string[];
  properties: UseLayoutDatabaseChartsOptions;
  read: Pick<UseLayoutMetricsResult, "data" | "status">;
}

/**
 * A chart for each metric, or why none.
 */
export interface UseChartListResult {
  charts: readonly LayoutChart[];
  /**
   * Why there is no chart: loading, unreadable metrics, or no group; absent when there are charts.
   */
  notice: ChartsNoticeKind | undefined;
}
