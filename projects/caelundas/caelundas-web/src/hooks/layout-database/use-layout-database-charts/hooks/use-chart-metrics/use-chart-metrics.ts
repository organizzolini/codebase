import { useMemo } from "react";

import { useMetricCatalog } from "../../../use-metric-catalog/use-metric-catalog";
import { useMetricValues } from "../../../use-metric-values/use-metric-values";

import type { UseChartMetricsResult } from "./use-chart-metrics.types";

// 🧩 Hook

/**
 * Gives the metrics to chart from those the link names, dates left out; the defaults when only dates are named.
 */
export function useChartMetrics(
  slugs: readonly string[],
): UseChartMetricsResult {
  // 🪝 Hooks
  const { listChartMetrics } = useMetricValues();
  const { catalog } = useMetricCatalog();
  const metrics = useMemo(
    () => listChartMetrics(catalog, slugs),
    [catalog, slugs, listChartMetrics],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { metrics };
}
