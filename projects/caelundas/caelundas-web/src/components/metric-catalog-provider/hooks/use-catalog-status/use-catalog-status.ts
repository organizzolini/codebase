import { useCallback } from "react";

import { MetricCatalogDocument } from "../../../../graphql/generated/operations";
import { queryApi } from "../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.utilities";
import {
  CATALOG_CACHE,
  CATALOG_KEY,
} from "../../metric-catalog-provider.constants";

import { useBuildMetricCatalog } from "./hooks/use-build-metric-catalog/use-build-metric-catalog";

import type { MetricCatalogQuery } from "../../../../graphql/generated/operations";
import type { UseMetricCatalogResult } from "../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.types";
import type { MetricCatalog } from "../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type { SettledCatalog } from "../../metric-catalog-provider.types";
import type { UseCatalogStatusResult } from "./use-catalog-status.types";

// 🧩 Hook

/**
 * Reads and forgets the kept metric catalog, asks the API for it, and tells how the read stands.
 */
export function useCatalogStatus(): UseCatalogStatusResult {
  // 🪝 Hooks
  const { buildMetricCatalog } = useBuildMetricCatalog();

  // 🏗 Setup
  // Forgets the catalog kept, so the next read asks the API again.
  const forgetMetricCatalog = useCallback((): void => {
    CATALOG_CACHE.delete(CATALOG_KEY);
  }, []);

  // How a read stands: ready with the catalog, an error without it but with a cause, else loading.
  const toCatalogStatus = useCallback(
    (settled: Readonly<SettledCatalog>): UseMetricCatalogResult["status"] => {
      if (settled.catalog !== undefined) {
        return "ready";
      }

      return settled.error === undefined ? "loading" : "error";
    },
    [],
  );

  // Reads the catalog of metrics the API measures: what each is called, shows, measures and how it adds up.
  const findMetricCatalog = useCallback(async (): Promise<
    MetricCatalogQuery["metricCatalog"]
  > => {
    const { metricCatalog } = await queryApi(MetricCatalogDocument, {});

    return metricCatalog;
  }, []);

  // Stays the same function while findMetricCatalog does, so an effect that reads does not run again each render.
  // Asks the API for the catalog once and keeps the answer; a failed read is forgotten.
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
  }, [findMetricCatalog, forgetMetricCatalog]);

  // Reads the catalog, asking the API only the first time.
  const readMetricCatalog = useCallback(
    async (): Promise<MetricCatalog> =>
      buildMetricCatalog(await askMetricCatalog()),
    [askMetricCatalog, buildMetricCatalog],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    askMetricCatalog,
    forgetMetricCatalog,
    readMetricCatalog,
    toCatalogStatus,
  };
}
