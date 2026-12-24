import type { SortLevelInput } from "../../../../../../graphql/generated/operations";
import type {
  MetricGroup,
  MetricNode,
} from "../../../../../calendar-frame/events-api.types";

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
    sorts: readonly SortLevelInput[] | undefined,
  ) => readonly MetricGroup[];
}
