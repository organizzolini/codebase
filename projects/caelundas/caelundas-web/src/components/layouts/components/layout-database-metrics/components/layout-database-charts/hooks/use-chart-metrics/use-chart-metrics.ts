import { useMemo } from "react";

import { useMetricCatalog } from "../../../../hooks/use-metric-catalog/use-metric-catalog";
import { useMetricOptions } from "../../../../hooks/use-metric-options/use-metric-options";

import type { UseChartMetricsResult } from "./use-chart-metrics.types";

// 🧩 Hook

/**
 * Gives the metrics to chart from those the link names, dates left out; the defaults when only dates are named.
 */
export function useChartMetrics(
  slugs: readonly string[],
): UseChartMetricsResult {
  // 🪝 Hooks
  const { listChartMetrics } = useMetricOptions();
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
