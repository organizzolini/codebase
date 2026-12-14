import type { ChartsNoticeKind } from "../../../../../components/layouts/layout-database-charts/layout-database-charts.types";
import type { UseGroupLevelsResult } from "../../../../query-data/use-group-levels/use-group-levels.types";
import type { UseLayoutMetricGroupsResult } from "../../../use-layout-metric-groups/use-layout-metric-groups.types";
import type { UseLayoutMetricsResult } from "../../../use-layout-metrics/use-layout-metrics.types";
import type {
  LayoutChart,
  UseLayoutDatabaseChartsOptions,
} from "../../use-layout-database-charts.types";

// 🏷️ Types

/**
 * What the charts are drawn from: properties, metrics and the reads.
 */
export interface UseChartListOptions {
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
