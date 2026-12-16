import type { ChartsNoticeKind } from "../../../../../components/layouts/layout-database-charts/layout-database-charts.types";
import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { SortDirection } from "../../../../../graphql/generated/operations";
import type { UseLayoutMetricGroupsResult } from "../../../use-layout-metric-groups/use-layout-metric-groups.types";
import type { UseLayoutMetricsResult } from "../../../use-layout-metrics/use-layout-metrics.types";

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
   * Why no chart is drawn, or nothing when one is.
   */
  findChartsNotice: (
    layout: Pick<UseLayoutMetricGroupsResult, "rows"> &
      Pick<UseLayoutMetricsResult, "status"> & {
        /** Whether the first read of every group and total has answered. */
        isLoaded: boolean;
      },
  ) => ChartsNoticeKind | undefined;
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
