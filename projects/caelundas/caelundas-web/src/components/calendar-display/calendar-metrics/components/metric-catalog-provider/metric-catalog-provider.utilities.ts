import { DEFAULT_METRICS } from "../../calendar-metrics.constants";

import type { EventMetricCatalogQuery } from "../../../../../graphql/generated/operations";
import type {
  MetricCatalog,
  MetricDescriptor,
} from "../../calendar-metrics.types";

// 🌎 Public Functions

/**
 * Indexes the API's metrics by slug, in the order it gave them, with each layout's default metrics the catalog has.
 */
export function buildMetricCatalog(
  answer: Readonly<EventMetricCatalogQuery["eventMetricCatalog"]>,
): MetricCatalog {
  const bySlug = new Map<string, MetricDescriptor>();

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
