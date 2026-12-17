import {
  CATALOG_CACHE,
  CATALOG_KEY,
} from "../../../components/layouts/layout-database-metrics/components/metric-catalog-provider/metric-catalog-provider.constants";
import { queryApi } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";
import { MetricCatalogDocument } from "../../../graphql/generated/operations";

import { buildMetricCatalog } from "./hooks/use-build-metric-catalog/use-build-metric-catalog.utilities";

import type { MetricCatalog } from "../../../components/layouts/layout-database-metrics/layout-database-metrics.types";
import type { MetricCatalogQuery } from "../../../graphql/generated/operations";

// 🌎 Public Functions

/**
 * Asks the API for the catalog once and keeps the answer; a failed read is forgotten.
 */
export async function askMetricCatalog(): Promise<
  MetricCatalogQuery["metricCatalog"]
> {
  let read = CATALOG_CACHE.get(CATALOG_KEY);

  if (read === undefined) {
    // The stack of a read stays shallow, so the query is made here.
    read = queryApi(MetricCatalogDocument, {});
    CATALOG_CACHE.set(CATALOG_KEY, read);
  }

  try {
    const { metricCatalog } = await read;

    return metricCatalog;
  } catch (error) {
    CATALOG_CACHE.delete(CATALOG_KEY);

    throw error;
  }
}

/**
 * Forgets the catalog kept, so the next read asks the API again.
 */
export function forgetMetricCatalog(): void {
  CATALOG_CACHE.delete(CATALOG_KEY);
}

/**
 * Reads the catalog, asking the API only the first time.
 */
export async function readMetricCatalog(): Promise<MetricCatalog> {
  return buildMetricCatalog(await askMetricCatalog());
}

// 🔏 Private Functions
