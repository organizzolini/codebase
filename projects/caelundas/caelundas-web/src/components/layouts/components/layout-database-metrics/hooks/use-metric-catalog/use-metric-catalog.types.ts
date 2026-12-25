import type { MetricCatalog } from "../../layout-database-metrics.types";

// 🏷️ Types

/**
 * The metrics the page loaded.
 */
export interface UseMetricCatalogResult {
  /**
   * Every metric there is, in the picker's order, and the defaults.
   */
  catalog: MetricCatalog;
}
