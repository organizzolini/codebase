import type { MetricLayoutProperties } from "../../../components/layouts/layout-database-metrics/metrics-layout.types";
import type { TotalsCardEntry } from "../../../components/layouts/layout-database-totals/layout-database-totals.types";
import type { UseLayoutMetricGroupsResult } from "../use-layout-metric-groups/use-layout-metric-groups.types";
import type { UseLayoutMetricsResult } from "../use-layout-metrics/use-layout-metrics.types";

// 🏷️ Types

/**
 * The totals' metrics, sorts, groups and colors, from the layout's properties.
 */
export type UseLayoutDatabaseTotalsOptions = Readonly<MetricLayoutProperties>;

/**
 * What the layout draws: a card per metric with its total, over the groups, which are open.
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
