import type { TotalsCardEntry } from "../../../components/layouts/layout-database-totals/layout-database-totals.types";
import type { UseGroupLevelsResult } from "../../query-data/use-group-levels/use-group-levels.types";
import type { UseLayoutMetricGroupsResult } from "../use-layout-metric-groups/use-layout-metric-groups.types";
import type { UseMetricReadResult } from "../use-layout-metrics/hooks/use-metric-read/use-metric-read.types";
import type { UseLayoutMetricsResult } from "../use-layout-metrics/use-layout-metrics.types";

// 🏷️ Types

/**
 * What the layout read and grouped: groups and totals.
 */
export interface UseLayoutDatabaseTotalsData {
  grouped: UseLayoutMetricGroupsResult;
  levels: UseGroupLevelsResult;
  read: UseMetricReadResult["read"];
}

/**
 * Each metric's total card, over the groups, and which are open.
 */
export interface UseLayoutDatabaseTotalsResult
  extends
    Pick<UseLayoutMetricGroupsResult, "expanded" | "groups" | "toggle">,
    Pick<UseLayoutMetricsResult, "data" | "error" | "refetch" | "status"> {
  /**
   * Each total paired with its metric, in order.
   */
  cards: readonly TotalsCardEntry[];
  /**
   * Whether the top level of groups is still being read for the first time.
   */
  isLoading: boolean;
  /**
   * The error of a read of groups that failed while others are drawn; none when every read answered.
   */
  readError: Error | null;
}
