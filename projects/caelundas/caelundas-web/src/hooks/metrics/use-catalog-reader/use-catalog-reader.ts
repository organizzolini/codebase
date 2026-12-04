import { useMemo } from "react";

import {
  CATALOG_CACHE,
  CATALOG_KEY,
} from "../../../components/calendar-display/calendar-metrics/components/metric-catalog-provider/metric-catalog-provider.constants";
import { buildMetricCatalog } from "../../../components/calendar-display/calendar-metrics/components/metric-catalog-provider/metric-catalog-provider.utilities";
import { findMetricCatalog } from "../../../components/calendar-display/events-calendar/components/events-api/events-api.utilities";

import type { MetricCatalog } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { SettledCatalog } from "../../../components/calendar-display/calendar-metrics/components/metric-catalog-provider/metric-catalog-provider.types";
import type { EventMetricCatalogQuery } from "../../../graphql/generated/operations";
import type { UseMetricCatalogResult } from "../use-metric-layout/hooks/use-metric-catalog/use-metric-catalog.types";
import type { UseCatalogReaderResult } from "./use-catalog-reader.types";

// 🧩 Hook

/**
 * Reads the metric catalog, asking the API only the first time.
 */
export function useCatalogReader(): UseCatalogReaderResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Forgets the catalog kept, so the next read asks the API again.
     */
    const forgetMetricCatalog = (): void => {
      CATALOG_CACHE.delete(CATALOG_KEY);
    };
    /**
     * Asks the API for the catalog once and keeps the answer; a failed read is forgotten, so the next asks again.
     */
    const askMetricCatalog = async (): Promise<
      EventMetricCatalogQuery["eventMetricCatalog"]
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
    };
    /**
     * Reads the catalog, asking the API only the first time.
     */
    const readMetricCatalog = async (): Promise<MetricCatalog> => {
      return buildMetricCatalog(await askMetricCatalog());
    };
    /**
     * How a read stands: ready with the catalog, an error without it but with a cause, else loading.
     */
    const toCatalogStatus = (
      settled: Readonly<SettledCatalog>,
    ): UseMetricCatalogResult["status"] => {
      if (settled.catalog !== undefined) {
        return "ready";
      }

      return settled.error === undefined ? "loading" : "error";
    };

    return {
      forgetMetricCatalog,
      readMetricCatalog,
      toCatalogStatus,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
