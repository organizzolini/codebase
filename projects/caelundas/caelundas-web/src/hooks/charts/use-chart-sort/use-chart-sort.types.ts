import type { ChartsNoticeKind } from "../../../components/calendar-display/calendar-charts/calendar-charts.types";
import type { GroupSort } from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseMetricLayoutResult } from "../../metrics/use-metric-layout/use-metric-layout.types";

// 🏷️ Types

/**
 * Orders a chart by a metric, and says why a chart has nothing to draw.
 */
export interface UseChartSortResult {
  /**
   * The sorts after a click on a metric's sort button: appended ascending, then descending, then removed.
   */
  cycleMetricSort: (
    sorts: readonly GroupSort[] | undefined,
    metric: string,
  ) => GroupSort[] | undefined;
  /**
   * Why there is no chart to draw: a failed read, metrics not read yet, or no group; nothing when there is one.
   */
  findChartsNotice: (
    layout: Pick<UseMetricLayoutResult, "data" | "rows" | "status">,
  ) => ChartsNoticeKind | undefined;
  /**
   * The way a metric's sort orders the groups; none when no sort is by it.
   */
  findMetricSortDirection: (
    sorts: readonly GroupSort[] | undefined,
    metric: string,
  ) => GroupSort["direction"] | undefined;
  // TODO: Declare what the hook returns.
}
