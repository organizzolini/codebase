import { createContext } from "react";

import type { UseMetricCatalogResult } from "../../../../../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.types";
import type { MetricCatalog } from "../../../../../../../layouts/components/layout-database-metrics/layout-database-metrics.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * What the catalog holds before it arrives: no metrics, and no defaults.
 */
export const EMPTY_CATALOG: MetricCatalog = {
  bySlug: new Map(),
  defaults: { charts: [], totals: [] },
  measures: [],
  metrics: [],
};

/**
 * Holds the catalog for the components beneath the provider.
 */
export const MetricCatalogContext = createContext<UseMetricCatalogResult>({
  catalog: EMPTY_CATALOG,
  error: undefined,
  retry: () => {},
  status: "loading",
});
