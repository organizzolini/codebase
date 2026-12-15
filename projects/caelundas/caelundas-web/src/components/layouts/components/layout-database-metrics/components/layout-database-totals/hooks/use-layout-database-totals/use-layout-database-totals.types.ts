import type { UseLayoutMetricGroupsResult } from "../../../../hooks/use-layout-metric-groups/use-layout-metric-groups.types";
import type { UseLayoutMetricsResult } from "../../../../hooks/use-layout-metrics/use-layout-metrics.types";
import type { MetricLayoutProperties } from "../../../../layout-database-metrics.types";
import type { TotalsCardEntry } from "../../layout-database-totals.types";

// 🏷️ Types

/**
 * The totals' metrics, sorts, groups and colors, from the layout's properties.
 */
export type UseLayoutDatabaseTotalsOptions = Readonly<MetricLayoutProperties>;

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
