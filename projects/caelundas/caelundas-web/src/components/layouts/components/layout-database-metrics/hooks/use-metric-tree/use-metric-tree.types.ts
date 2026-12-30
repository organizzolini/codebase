import type { SortingFacetInput } from "../../../../../../graphql/generated/operations";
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
   * The tree with every facet ordered by the sorts, the first.
   */
  sortMetricGroups: (
    groups: readonly MetricGroup[],
    sorts: readonly SortingFacetInput[] | undefined,
  ) => readonly MetricGroup[];
}
