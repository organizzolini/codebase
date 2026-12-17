import type {
  MetricGroup,
  MetricNode,
} from "../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type { QuerySortLevel } from "../../../../../query-bar/components/sort-strip/sort-strip.types";

// 🏷️ Types

/**
 * What metric tree gives.
 */
export interface UseMetricTreeResult {
  /**
   * The groups the tree shows with some open: each open group.
   */
  flattenMetricGroups: (
    groups: readonly MetricGroup[],
    expanded: ReadonlySet<string>,
  ) => MetricNode[];
  /**
   * The tree with every level ordered by the sorts, the first.
   */
  sortMetricGroups: (
    groups: readonly MetricGroup[],
    sorts: readonly QuerySortLevel[] | undefined,
  ) => readonly MetricGroup[];
}
