import type { MetricsData } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type {
  MetricCatalogQuery,
  MetricsInput,
} from "../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What events api gives.
 */
export interface UseEventsApiResult {
  /**
   * Reads the catalog of metrics the API measures: what.
   */
  findMetricCatalog: () => Promise<MetricCatalogQuery["metricCatalog"]>;
  /**
   * Reads a period's event metrics, for the whole set.
   */
  findMetrics: (input: MetricsInput) => Promise<MetricsData>;
}
