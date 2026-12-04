import type {
  MetricGroup,
  MetricNode,
  MetricTreeIds,
} from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";

// 🏷️ Types

/**
 * Describes the metric groups' ids and flattens the tree to the rows it shows.
 */
export interface UseMetricGroupsResult {
  /**
   * The sorted ids of every group, each one's level, and the first path: what the table's shared state is told.
   */
  describeMetricGroups: (groups: readonly MetricGroup[]) => MetricTreeIds;
  /**
   * The groups the tree shows with some open: each open group gives way to its subgroups, and the rest show themselves, in order.
   */
  flattenMetricGroups: (
    groups: readonly MetricGroup[],
    expanded: ReadonlySet<string>,
  ) => MetricNode[];
  // TODO: Declare what the hook returns.
}
