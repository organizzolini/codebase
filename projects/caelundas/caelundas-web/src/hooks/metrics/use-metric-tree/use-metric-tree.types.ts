import type { MetricGroup } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { GroupSort } from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";

// 🏷️ Types

/**
 * Sorts the metric groups the layout shows.
 */
export interface UseMetricTreeResult {
  /**
   * The tree with every level ordered by the sorts, the first sort first; the same tree when there are none.
   */
  sortMetricGroups: (
    groups: readonly MetricGroup[],
    sorts: readonly GroupSort[] | undefined,
  ) => readonly MetricGroup[];
  // TODO: Declare what the hook returns.
}
