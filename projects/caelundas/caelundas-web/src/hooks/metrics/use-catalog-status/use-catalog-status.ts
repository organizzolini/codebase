import { useCallback } from "react";

import {
  askMetricCatalog,
  forgetMetricCatalog,
  readMetricCatalog,
} from "./use-catalog-status.utilities";

import type { SettledCatalog } from "../../../components/layouts/layout-database-metrics/components/metric-catalog-provider/metric-catalog-provider.types";
import type { UseMetricCatalogResult } from "../use-metric-catalog/use-metric-catalog.types";
import type { UseCatalogStatusResult } from "./use-catalog-status.types";

// 🧩 Hook

/**
 * Reads and forgets the kept metric catalog, asks the API for it, and tells how the read stands.
 */
export function useCatalogStatus(): UseCatalogStatusResult {
  // 🪝 Hooks

  // 🏗 Setup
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
