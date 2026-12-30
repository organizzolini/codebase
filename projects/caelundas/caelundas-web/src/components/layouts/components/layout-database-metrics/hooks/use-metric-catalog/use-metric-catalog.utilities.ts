import { TOTAL_DURATION_NAME } from "../../../../../calendar-frame/events-api.constants";
import { isMetricLayout } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import { DEFAULT_METRICS } from "../../layout-database-metrics.constants";

import type {
  MetricFieldsFragment,
  MetricsQuery,
  SortingFacetInput,
} from "../../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { MetricCatalog } from "../../layout-database-metrics.types";

// 🌎 Public Functions

/**
 * Indexes the API's metrics by slug, in order, with layout defaults.
 */
export function buildMetricCatalog(
  answer: Readonly<MetricsQuery["metrics"]>,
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

/** The sorts that are not by a metric, which only the metric layouts order by. */
export function dropMetricSorts(
  catalog: Readonly<MetricCatalog>,
  sort: readonly SortingFacetInput[],
): SortingFacetInput[] {
  const kept: SortingFacetInput[] = [];

  // A loop rather than a filter callback keeps the call stacks shallow.
  for (const facet of sort) {
    if (!isMetricName(catalog, facet.field)) kept.push(facet);
  }

  return kept;
}

/**
 * Whether a link's name is a metric's, by the catalog; `duration` is the column, its metric named in full.
 */
export function isMetricName(
  catalog: Readonly<MetricCatalog>,
  name: string,
): boolean {
  if (name === "duration") return false;

  return catalog.bySlug.has(name === TOTAL_DURATION_NAME ? "duration" : name);
}

/**
 * The metrics the Charts draw: those given without the dates, or the Charts' defaults when none is left.
 */
export function listChartMetrics(
  catalog: Readonly<MetricCatalog>,
  slugs: readonly string[],
): readonly string[] {
  const kept: string[] = [];

  // A loop rather than a filter callback keeps the call stacks shallow.
  for (const slug of slugs) {
    if (catalog.bySlug.get(slug)?.unit !== "INSTANT") {
      kept.push(slug);
    }
  }

  if (kept.length === slugs.length) {
    return slugs;
  }

  return kept.length === 0 ? catalog.defaults.charts : kept;
}

/**
 * The metrics a layout shows: the link's, else the layout's defaults; none until the catalog loads.
 */
export function resolveMetrics(
  catalog: Readonly<MetricCatalog>,
  layout: LayoutName | undefined,
  slugs?: readonly string[],
): readonly string[] {
  const metricLayout = isMetricLayout(layout) ? layout : "charts";
  // The loader has refused a link naming a metric the catalog does not hold.
  const chosen =
    slugs?.length && catalog.bySlug.size > 0
      ? slugs
      : catalog.defaults[metricLayout];

  return layout === "charts" ? listChartMetrics(catalog, chosen) : chosen;
}

// 🔏 Private Functions
