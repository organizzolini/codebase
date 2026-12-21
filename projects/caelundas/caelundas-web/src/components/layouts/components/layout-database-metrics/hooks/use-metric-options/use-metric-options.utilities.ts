import { isMetricLayout } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";

import type { LayoutName } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { MetricCatalog } from "../../layout-database-metrics.types";

// 🌎 Public Functions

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
 * The metrics a layout shows: the link's that the catalog knows, else the layout's defaults; none until the catalog loads.
 */
export function resolveMetrics(
  catalog: Readonly<MetricCatalog>,
  layout: LayoutName | undefined,
  slugs?: readonly string[],
): readonly string[] {
  const metricLayout = isMetricLayout(layout) ? layout : "charts";
  const known: string[] = [];

  // A loop rather than a filter callback keeps the call stacks shallow.
  for (const slug of slugs ?? []) {
    if (catalog.bySlug.has(slug)) {
      known.push(slug);
    }
  }

  const chosen = known.length > 0 ? known : catalog.defaults[metricLayout];

  return layout === "charts" ? listChartMetrics(catalog, chosen) : chosen;
}

// 🔏 Private Functions
