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
   * The sorts after a click on a metric's sort button: appended.
   */
  cycleMetricSort: (
    sorts: readonly QuerySortLevel[] | undefined,
    metric: string,
  ) => QuerySortLevel[] | undefined;
  /**
   * Why there is no chart to draw: a failed read, metrics.
   */
  findChartsNotice: (
    layout: Pick<UseLayoutMetricGroupsResult, "data" | "rows"> &
      Pick<UseLayoutMetricsResult, "status">,
  ) => ChartsNoticeKind | undefined;
  /**
   * The way a metric's sort orders the groups; none.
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
