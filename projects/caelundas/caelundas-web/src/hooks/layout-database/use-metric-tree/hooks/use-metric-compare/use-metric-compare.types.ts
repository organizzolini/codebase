import type { MetricGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";

// 🏷️ Types

/**
 * What the metric group compare functions give.
 */
export interface UseMetricCompareResult {
  /**
   * How two groups order under one sort: by tag rank, name, or a metric's value.
   */
  compareMetricGroups: (
    sort: QuerySortLevel,
    pair: readonly [MetricGroup, MetricGroup],
  ) => number;
  /**
   * How two groups order under several sorts, the first deciding and each next breaking its ties.
   */
  createGroupCompare: (
    sorts: readonly QuerySortLevel[],
  ) => (left: MetricGroup, right: MetricGroup) => number;
  /**
   * The metric a sort measures: its own, or the event count.
   */
  getSortMetric: (sort: QuerySortLevel) => string | undefined;
}
