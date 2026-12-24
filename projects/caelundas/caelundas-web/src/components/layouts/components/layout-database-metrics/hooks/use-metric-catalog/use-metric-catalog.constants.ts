import { createContext } from "react";

import type { MetricCatalog } from "../../layout-database-metrics.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * A catalog of no metrics and no defaults.
 */
export const EMPTY_CATALOG: MetricCatalog = {
  bySlug: new Map(),
  defaults: { charts: [], totals: [] },
  measures: [],
  metrics: [],
};

/**
 * The catalog the page loaded, for every component beneath it.
 */
export const MetricCatalogContext = createContext<MetricCatalog>(EMPTY_CATALOG);
