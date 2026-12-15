import { useCallback } from "react";

import { DEFAULT_METRICS } from "../../../../../layouts/components/layout-database-metrics/layout-database-metrics.constants";

import type {
  MetricCatalogQuery,
  MetricFieldsFragment,
} from "../../../../../../graphql/generated/operations";
import type { MetricCatalog } from "../../../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type { UseBuildMetricCatalogResult } from "./use-build-metric-catalog.types";

// 🧩 Hook

/**
 * Gives the builder of the metric catalog.
 */
export function useBuildMetricCatalog(): UseBuildMetricCatalogResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Indexes the API's metrics by slug, in order, with layout defaults.
   */
  const buildMetricCatalog = useCallback(
    (answer: Readonly<MetricCatalogQuery["metricCatalog"]>): MetricCatalog => {
      const bySlug = new Map<string, MetricFieldsFragment>();

      for (const metric of answer.metrics) {
        bySlug.set(metric.slug, metric);
      }

      return {
        bySlug,
        defaults: {
          charts: DEFAULT_METRICS.charts.filter((slug) => bySlug.has(slug)),
          totals: DEFAULT_METRICS.totals.filter((slug) => bySlug.has(slug)),
        },
        measures: answer.measures,
        metrics: answer.metrics,
      };
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { buildMetricCatalog };
}
