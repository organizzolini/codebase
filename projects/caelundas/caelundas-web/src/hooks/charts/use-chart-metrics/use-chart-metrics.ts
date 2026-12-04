import { useMemo } from "react";

import { useMetricCatalog } from "../../metrics/use-metric-layout/hooks/use-metric-catalog/use-metric-catalog";
import { useMetricList } from "../../metrics/use-metric-list/use-metric-list";

import type { UseChartMetricsResult } from "./use-chart-metrics.types";

// 🧩 Hook

/**
 * Lists the metrics the Charts draw: those a link names, without the dates, or the Charts' defaults.
 */
export function useChartMetrics(
  slugs: readonly string[],
): UseChartMetricsResult {
  // 🪝 Hooks
  const { catalog } = useMetricCatalog();
  const { listChartMetrics } = useMetricList();

  // 🏗 Setup
  // Dates cannot be charted, so a link that names them draws the rest.
  const metrics = useMemo(
    () => listChartMetrics(catalog, slugs),
    [catalog, slugs],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { catalog, metrics };
}
