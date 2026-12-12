import type { MetricGroup } from "../../../../../components/layouts/layout-database-metrics/layout-database-metrics.types";
import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";

// 🏷️ Types

/**
 * What the metric group comparer gives.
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
   * The metric a sort measures: its own, or the event count.
   */
  getSortMetric: (sort: QuerySortLevel) => string | undefined;
}
