import type { LoadedMetrics } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/calendar-metrics.types";
import type { UseGroupLevelsResult } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.types";
import type { UseLayoutMetricGroupsResult } from "../../../../hooks/use-layout-metric-groups/use-layout-metric-groups.types";
import type { TotalsCardEntry } from "../../layout-database-totals.types";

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
