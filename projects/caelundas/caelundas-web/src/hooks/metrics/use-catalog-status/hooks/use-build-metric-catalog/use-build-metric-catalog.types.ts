import type { MetricCatalog } from "../../../../../components/layouts/layout-database-metrics/layout-database-metrics.types";
import type { MetricCatalogQuery } from "../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What the metric catalog builder gives.
 */
export interface UseBuildMetricCatalogResult {
  /**
   * Indexes the API's metrics by slug, with each layout's default metrics the catalog has.
   */
  buildMetricCatalog: (
    answer: Readonly<MetricCatalogQuery["metricCatalog"]>,
  ) => MetricCatalog;
}
