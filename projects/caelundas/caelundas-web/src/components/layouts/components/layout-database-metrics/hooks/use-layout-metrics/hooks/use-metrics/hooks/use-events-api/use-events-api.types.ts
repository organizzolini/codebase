import type {
  MetricCatalogQuery,
  MetricsInput,
} from "../../../../../../../../../../graphql/generated/operations";
import type { MetricsData } from "../../../../../../../../../query-bar/components/query-data/components/data-api/events-api.types";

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
