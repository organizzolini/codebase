import type {
  SortLevelInput,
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
    sorts: readonly SortLevelInput[] | undefined,
    metric: string,
  ) => SortLevelInput[] | undefined;
  /**
   * How a metric's sort orders the groups, if one does.
   */
  findMetricSortDirection: (
    sorts: readonly SortLevelInput[] | undefined,
    metric: string,
  ) => SortOrder | undefined;
  /**
   * Whether a sort orders the groups by a metric.
   */
  isMetricSort: (sort: SortLevelInput, metric: string) => boolean;
}
