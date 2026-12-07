import type {
  MetricGroup,
  MetricNode,
  MetricTreeIds,
} from "../../../components/layouts/metrics/metrics.types";
import type { GroupSort } from "../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";

// 🏷️ Types

/**
 * What metric tree gives.
 */
export interface UseMetricTreeResult {
  /**
   * The sorted ids of every group, each one's level.
   */
  describeMetricGroups: (groups: readonly MetricGroup[]) => MetricTreeIds;
  /**
   * The groups the tree shows with some open: each open group.
   */
  flattenMetricGroups: (
    groups: readonly MetricGroup[],
    expanded: ReadonlySet<string>,
  ) => MetricNode[];
  /**
   * The metric a sort measures: its own, or the event count.
   */
  getSortMetric: (sort: GroupSort) => string | undefined;
  /**
   * The tree with every level ordered by the sorts, the first.
   */
  sortMetricGroups: (
    groups: readonly MetricGroup[],
    sorts: readonly GroupSort[] | undefined,
  ) => readonly MetricGroup[];
}
