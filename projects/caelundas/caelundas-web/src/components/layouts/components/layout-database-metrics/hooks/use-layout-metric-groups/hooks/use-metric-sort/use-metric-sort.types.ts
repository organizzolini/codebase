import type { SortLevelInput } from "../../../../../../../../graphql/generated/operations";
import type { MetricCatalog } from "../../../../layout-database-metrics.types";

// 🏷️ Types

/**
 * What metricSort gives.
 */
export interface UseMetricSortResult {
  /**
   * The leading metric sorts, up to the first other.
   */
  toMetricSort: (
    catalog: Readonly<MetricCatalog>,
    sort: readonly SortLevelInput[] | undefined,
  ) => SortLevelInput[];
}
