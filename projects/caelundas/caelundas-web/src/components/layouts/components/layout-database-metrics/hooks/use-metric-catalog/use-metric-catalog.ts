import { useContext } from "react";

import { MetricCatalogContext } from "./use-metric-catalog.constants";

import type { UseMetricCatalogResult } from "./use-metric-catalog.types";

// 🧩 Hook

/**
 * Reads the metric catalog the page loaded with its events.
 */
export function useMetricCatalog(): UseMetricCatalogResult {
  // 🪝 Hooks
  const catalog = useContext(MetricCatalogContext);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { catalog };
}
