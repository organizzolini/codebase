import type { TotalsCardEntry } from "../../../components/layouts/layout-database-totals/layout-database-totals.types";
import type { LoadedMetrics } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-metrics.types";
import type { UseGroupLevelsResult } from "../../query-data/use-group-levels/use-group-levels.types";
import type { UseLayoutMetricGroupsResult } from "../use-layout-metric-groups/use-layout-metric-groups.types";

// 🏷️ Types

/**
 * What the layout read and grouped: groups and totals.
 */
export interface UseLayoutDatabaseTotalsData {
  grouped: UseLayoutMetricGroupsResult;
  levels: UseGroupLevelsResult;
  read: LoadedMetrics;
}

/**
 * Each metric's total card, over the groups, and which are open.
 */
export interface UseLayoutDatabaseTotalsResult
  extends
    Pick<UseLayoutMetricGroupsResult, "expanded" | "groups" | "toggle">,
    Pick<LoadedMetrics, "data"> {
  /**
   * Each total paired with its metric, in order.
   */
  cards: readonly TotalsCardEntry[];
  /**
   * The error of a read of groups that failed while others are drawn; none when every read answered.
   */
  readError: Error | null;
}
