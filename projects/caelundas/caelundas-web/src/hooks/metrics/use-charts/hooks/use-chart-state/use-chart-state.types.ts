import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { SortDirection } from "../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What chart state gives.
 */
export interface UseChartStateResult {
  /**
   * The sorts after a click on a metric's sort button.
   */
  cycleMetricSort: (
    sorts: readonly QuerySortLevel[] | undefined,
    metric: string,
  ) => QuerySortLevel[] | undefined;
  /**
   * How a metric's sort orders the groups, if one does.
   */
  findMetricSortDirection: (
    sorts: readonly QuerySortLevel[] | undefined,
    metric: string,
  ) => SortDirection | undefined;
  /**
   * Whether a sort orders the groups by a metric.
   */
  isMetricSort: (sort: QuerySortLevel, metric: string) => boolean;
}
