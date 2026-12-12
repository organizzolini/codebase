import type { SettledCatalog } from "../../../components/layouts/layout-database-metrics/components/metric-catalog-provider/metric-catalog-provider.types";
import type { MetricCatalog } from "../../../components/layouts/layout-database-metrics/layout-database-metrics.types";
import type { MetricCatalogQuery } from "../../../graphql/generated/operations";
import type { UseMetricCatalogResult } from "../../layout/use-metric-layout/hooks/use-metric-catalog/use-metric-catalog.types";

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
