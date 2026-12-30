import type {
  SortingFacetInput,
  SortOrder,
} from "../../../../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What chart state gives.
 */
export interface UseChartStateResult {
  /**
   * The sorts after a click on a metric's sort button.
   */
  cycleMetricSort: (
    sorts: readonly SortingFacetInput[] | undefined,
    metric: string,
  ) => SortingFacetInput[] | undefined;
  /**
   * How a metric's sort orders the groups, if one does.
   */
  findMetricSortDirection: (
    sorts: readonly SortingFacetInput[] | undefined,
    metric: string,
  ) => SortOrder | undefined;
  /**
   * Whether a sort orders the groups by a metric.
   */
  isMetricSort: (sort: SortingFacetInput, metric: string) => boolean;
}
