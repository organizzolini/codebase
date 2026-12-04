import type { MetricCatalog } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { SettledCatalog } from "../../../components/calendar-display/calendar-metrics/components/metric-catalog-provider/metric-catalog-provider.types";
import type { UseMetricCatalogResult } from "../use-metric-layout/hooks/use-metric-catalog/use-metric-catalog.types";

// 🏷️ Types

/**
 * Reads the metric catalog, asking the API only the first time.
 */
export interface UseCatalogReaderResult {
  /**
   * Forgets the catalog kept, so the next read asks the API again.
   */
  forgetMetricCatalog: () => void;
  /**
   * Reads the catalog, asking the API only the first time.
   */
  readMetricCatalog: () => Promise<MetricCatalog>;
  /**
   * How a read stands: ready with the catalog, an error without it but with a cause, else loading.
   */
  toCatalogStatus: (
    settled: Readonly<SettledCatalog>,
  ) => UseMetricCatalogResult["status"];
  // TODO: Declare what the hook returns.
}
