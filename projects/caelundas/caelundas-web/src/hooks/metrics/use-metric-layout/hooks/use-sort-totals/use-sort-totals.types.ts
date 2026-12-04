import type { EventMetricsData } from "../../../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { GroupSort } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";

// 🏷️ Types

/**
 * Adds the sort's metrics and keeps the totals shown.
 */
export interface UseSortTotalsResult {
  /**
   * The metrics to read: those shown, then any a sort orders by.
   */
  addSortMetrics: (
    metrics: readonly string[],
    sorts: readonly GroupSort[] | undefined,
  ) => readonly string[];
  /**
   * The totals of the metrics shown only.
   */
  keepShownTotals: (
    data: EventMetricsData,
    metrics: readonly string[],
  ) => EventMetricsData;
  // TODO: Declare what the hook returns.
}
