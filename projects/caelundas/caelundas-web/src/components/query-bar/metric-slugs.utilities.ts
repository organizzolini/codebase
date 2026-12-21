import {
  METRIC_SLUG_PATTERN,
  OLD_METRIC_ALIASES,
} from "../layouts/components/layout-database-metrics/layout-database-metrics.constants";

// 🌎 Public Functions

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
