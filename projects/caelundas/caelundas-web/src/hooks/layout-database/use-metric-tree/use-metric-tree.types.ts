import type { MetricTreeIds } from "../../../components/layouts/layout-database-metrics/layout-database-metrics.types";
import type {
  MetricGroup,
  MetricNode,
} from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";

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
  getSortMetric: (sort: QuerySortLevel) => string | undefined;
  /**
   * The tree with every level ordered by the sorts, the first.
   */
  sortMetricGroups: (
    groups: readonly MetricGroup[],
    sorts: readonly QuerySortLevel[] | undefined,
  ) => readonly MetricGroup[];
}
