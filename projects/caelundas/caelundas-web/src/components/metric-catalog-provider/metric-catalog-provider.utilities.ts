import { DEFAULT_METRICS } from "../layouts/components/metrics/metrics.constants";

import type {
  MetricCatalogQuery,
  MetricFieldsFragment,
} from "../../graphql/generated/operations";
import type { MetricCatalog } from "../layouts/components/metrics/metrics.types";

// 🌎 Public Functions

/**
 * Indexes the API's metrics by slug, in the order it gave them, with each layout's default metrics the catalog has.
 */
export function buildMetricCatalog(
  answer: Readonly<MetricCatalogQuery["metricCatalog"]>,
): MetricCatalog {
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
}

// 🔏 Private Functions
