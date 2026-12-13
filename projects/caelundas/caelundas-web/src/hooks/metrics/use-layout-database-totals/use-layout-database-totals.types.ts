import type { MetricLayoutProperties } from "../../../components/layouts/layout-database-metrics/metrics-layout.types";
import type { TotalsCardEntry } from "../../../components/layouts/layout-database-totals/layout-database-totals.types";
import type { UseLayoutMetricGroupsResult } from "../use-layout-metric-groups/use-layout-metric-groups.types";
import type { UseLayoutMetricsResult } from "../use-layout-metrics/use-layout-metrics.types";

// 🏷️ Types

/**
 * The layout's properties, and what it read and grouped.
 */
export interface UseLayoutDatabaseTotalsOptions extends Readonly<MetricLayoutProperties> {
  groups: UseLayoutMetricGroupsResult;
  read: UseLayoutMetricsResult;
}

/**
 * Each metric's total card, over the groups, and which are open.
 */
export interface UseLayoutDatabaseTotalsResult
  extends
    Pick<UseLayoutMetricGroupsResult, "data" | "expanded" | "toggle">,
    Pick<UseLayoutMetricsResult, "error" | "refetch" | "status"> {
  /**
   * Each total paired with its metric, in order.
   */
  cards: readonly TotalsCardEntry[];
}
