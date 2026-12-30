import { createContext } from "react";

import { DEFAULT_METRICS } from "../../layout-database-metrics.constants";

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
 * The catalog until it is read: each layout's own metrics alone.
 */
export const UNREAD_CATALOG: MetricCatalog = {
  ...EMPTY_CATALOG,
  defaults: DEFAULT_METRICS,
};

/**
 * The catalog the page loaded, for every component beneath it.
 */
export const MetricCatalogContext = createContext<MetricCatalog>(EMPTY_CATALOG);
