import type { SortingFacetInput } from "../../../../../../../../graphql/generated/operations";
import type { MetricGroup } from "../../../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * What the metric group compare functions give.
 */
export interface UseMetricCompareResult {
  /**
   * How two groups order under one sort: by attribute rank, name, or a metric's value.
   */
  compareMetricGroups: (
    sort: SortingFacetInput,
    pair: readonly [MetricGroup, MetricGroup],
  ) => number;
  /**
   * How two groups order under several sorts, the first deciding and each next breaking its ties.
   */
  createGroupCompare: (
    sorts: readonly SortingFacetInput[],
  ) => (left: MetricGroup, right: MetricGroup) => number;
}
