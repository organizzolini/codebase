import { useCallback } from "react";

import {
  CATALOG_CACHE,
  CATALOG_KEY,
} from "../../../components/layouts/metrics/components/metric-catalog-provider/metric-catalog-provider.constants";
import { buildMetricCatalog } from "../../../components/layouts/metrics/components/metric-catalog-provider/metric-catalog-provider.utilities";
import { useEventsApi } from "../../tags/use-events-api/use-events-api";

import type { SettledCatalog } from "../../../components/layouts/metrics/components/metric-catalog-provider/metric-catalog-provider.types";
import type { MetricCatalog } from "../../../components/layouts/metrics/metrics.types";
import type { MetricCatalogQuery } from "../../../graphql/generated/operations";
import type { UseMetricCatalogResult } from "../../layout/use-metric-layout/hooks/use-metric-catalog/use-metric-catalog.types";
import type { UseCatalogStatusResult } from "./use-catalog-status.types";

// 🧩 Hook

/**
 * Gives the catalog status functions.
 */
export function useCatalogStatus(): UseCatalogStatusResult {
  // 🪝 Hooks
  const { findMetricCatalog } = useEventsApi();

  // 🏗 Setup

  // 💪 Handlers
  // Stable while the API reader is, so an effect that reads does not run again each render.
  /**
   * Asks the API for the catalog once and keeps the answer; a failed read is forgotten, so the next asks again.
   */
  const askMetricCatalog = useCallback(async (): Promise<
    MetricCatalogQuery["metricCatalog"]
  > => {
    const kept = CATALOG_CACHE.get(CATALOG_KEY);

    if (kept !== undefined) {
      return kept;
    }

    const read = findMetricCatalog();

    CATALOG_CACHE.set(CATALOG_KEY, read);
    read.catch(() => {
      forgetMetricCatalog();
    });

    return read;
  }, [findMetricCatalog]);

  /**
   * Reads the catalog, asking the API only the first time.
   */
  const readMetricCatalog = useCallback(
    async (): Promise<MetricCatalog> =>
      buildMetricCatalog(await askMetricCatalog()),
    [askMetricCatalog],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    askMetricCatalog,
    forgetMetricCatalog,
    readMetricCatalog,
    toCatalogStatus,
  };
}

// 🔏 Private Functions

/**
 * Forgets the catalog kept, so the next read asks the API again.
 */
function forgetMetricCatalog(): void {
  CATALOG_CACHE.delete(CATALOG_KEY);
}

/**
 * How a read stands: ready with the catalog, an error without it but with a cause, else loading.
 */
function toCatalogStatus(
  settled: Readonly<SettledCatalog>,
): UseMetricCatalogResult["status"] {
  if (settled.catalog !== undefined) {
    return "ready";
  }

  return settled.error === undefined ? "loading" : "error";
}
