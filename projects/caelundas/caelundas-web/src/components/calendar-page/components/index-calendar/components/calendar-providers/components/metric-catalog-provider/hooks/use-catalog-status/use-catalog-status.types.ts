import type { MetricCatalogQuery } from "../../../../../../../../../../graphql/generated/operations";
import type { UseMetricCatalogResult } from "../../../../../../../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.types";
import type { MetricCatalog } from "../../../../../../../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type { SettledCatalog } from "../../metric-catalog-provider.types";

// 🏷️ Types

/**
 * What catalog status gives.
 */
export interface UseCatalogStatusResult {
  /**
   * Asks the API for the catalog once and keeps the answer.
   */
  askMetricCatalog: () => Promise<MetricCatalogQuery["metricCatalog"]>;
  /**
   * Forgets the catalog kept, so the next read asks the API.
   */
  forgetMetricCatalog: () => void;
  /**
   * Reads the catalog, asking the API only the first time.
   */
  readMetricCatalog: () => Promise<MetricCatalog>;
  /**
   * How a read stands: ready with the catalog, an error without.
   */
  toCatalogStatus: (
    settled: Readonly<SettledCatalog>,
  ) => UseMetricCatalogResult["status"];
}
