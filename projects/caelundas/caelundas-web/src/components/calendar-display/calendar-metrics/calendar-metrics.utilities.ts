import { isMetricView } from "../events-calendar/components/calendar-views/calendar-views.utilities";

import {
  METRIC_SLUG_PATTERN,
  OLD_METRIC_ALIASES,
} from "./calendar-metrics.constants";

import type { CalendarViewName } from "../events-calendar/components/calendar-views/calendar-views.types";
import type { MetricCatalog } from "./calendar-metrics.types";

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
 * Reads a link's metrics, a slug or a list: old names become slugs; non-slugs and repeats are dropped.
 */
export function parseMetrics(value: unknown): string[] | undefined {
  const slugs: string[] = [];

  const items: unknown[] = Array.isArray(value) ? value : [value];

  for (const item of items) {
    const slug = toMetricSlug(item);

    if (slug !== undefined && !slugs.includes(slug)) {
      slugs.push(slug);
    }
  }

  return slugs.length === 0 ? undefined : slugs;
}

/**
 * The metrics a layout shows: the link's that the catalog knows, else the layout's defaults; none until the catalog loads.
 */
export function resolveMetrics(
  catalog: Readonly<MetricCatalog>,
  view: CalendarViewName | undefined,
  slugs?: readonly string[],
): readonly string[] {
  const layout = isMetricView(view) ? view : "charts";
  const known = (slugs ?? []).filter((slug) => catalog.bySlug.has(slug));
  const chosen = known.length > 0 ? known : catalog.defaults[layout];

  return view === "charts" ? listChartMetrics(catalog, chosen) : chosen;
}

/**
 * A metric's slug as a link wrote it: a slug, or an old name taken for its slug; nothing for anything else.
 */
export function toMetricSlug(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const slug =
    (Object.hasOwn(OLD_METRIC_ALIASES, value)
      ? OLD_METRIC_ALIASES[value]
      : undefined) ?? value;

  return METRIC_SLUG_PATTERN.test(slug) ? slug : undefined;
}

// 🔏 Private Functions
