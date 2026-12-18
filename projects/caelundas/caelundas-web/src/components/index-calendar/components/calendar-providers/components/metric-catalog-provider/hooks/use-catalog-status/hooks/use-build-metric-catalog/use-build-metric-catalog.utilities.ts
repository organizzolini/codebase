import { DEFAULT_METRICS } from "../../../../../../../../../layouts/components/layout-database-metrics/layout-database-metrics.constants";

import type {
  MetricCatalogQuery,
  MetricFieldsFragment,
} from "../../../../../../../../../../graphql/generated/operations";
import type { MetricCatalog } from "../../../../../../../../../layouts/components/layout-database-metrics/layout-database-metrics.types";

// 🌎 Public Functions

/**
 * Indexes the API's metrics by slug, in order, with layout defaults.
 */
export function buildMetricCatalog(
  answer: Readonly<MetricCatalogQuery["metricCatalog"]>,
): MetricCatalog {
  const bySlug = new Map<string, MetricFieldsFragment>();

  for (const metric of answer.metrics) {
    bySlug.set(metric.slug, metric);
  }

  const defaults: Record<"charts" | "totals", string[]> = {
    charts: [],
    totals: [],
  };

  // Loops rather than filter callbacks keep the call stacks shallow.
  for (const layout of ["charts", "totals"] as const) {
    for (const slug of DEFAULT_METRICS[layout]) {
      if (bySlug.has(slug)) {
        defaults[layout].push(slug);
      }
    }
  }

  return {
    bySlug,
    defaults,
    measures: answer.measures,
    metrics: answer.metrics,
  };
}

// 🔏 Private Functions
