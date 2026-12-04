import type { GroupSort } from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";

// 🏷️ Types

/**
 * Reads the metric a sort orders by.
 */
export interface UseMetricSortResult {
  /**
   * The metric a sort measures: its own.
   */
  getSortMetric: (sort: GroupSort) => string | undefined;
  // TODO: Declare what the hook returns.
}
