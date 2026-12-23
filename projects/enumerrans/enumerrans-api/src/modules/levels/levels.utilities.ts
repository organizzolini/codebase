import {
  bucketNameOf,
  BUCKETS,
  METRICS,
  TAGS,
} from "@codebase/enumerrans-core";

import { OTHER } from "../numbers-query/modules/filtering-sql/filtering-sql.constants";
import { notFound } from "../requests/requests.utilities";

import type { LevelRow } from "../numbers-query/numbers-query.types";
import type { MetricDefinition } from "./levels.types";
import type { GraphQLData, Heading } from "@codebase/interface";

// 🌎 Public Functions

/** A level's rows as headings, named from its bucket set or branch. */
export function headingsOf(
  rows: readonly LevelRow[],
  level: string,
  metrics: readonly MetricDefinition[],
): GraphQLData<Heading>[] {
  return rows.flatMap((row) => {
    const { count, slug } = row;
    if (slug === null || count === null) return [];

    // A heading the catalog does not name is left out.
    return labelsOf(level, slug).map((label) => ({
      count,
      filter: `${level}/${slug}`,
      metrics: metrics.map((metric) => {
        const value = row[metric.slug];

        return {
          slug: metric.slug,
          value: typeof value === "number" ? value : null,
        };
      }),
      ...label,
    }));
  });
}

/** The metrics named, in order. @throws a NOT_FOUND error for an unknown slug. */
export function metricsOf(slugs: readonly string[]): MetricDefinition[] {
  return slugs.map((slug) => {
    const metric = METRICS.find((candidate) => candidate.slug === slug);

    if (metric === undefined) {
      throw notFound(slug, "metric");
    }

    return metric;
  });
}

// 🔏 Private Functions

/** A heading's name and note: its tag's, its bucket's bounds, or Other. */
function labelsOf(
  level: string,
  slug: string,
): { name: string; note: null | string }[] {
  if (slug === OTHER) return [{ name: "Other", note: null }];

  const bucket = BUCKETS.find((candidate) => candidate.slug === level);

  return bucket === undefined
    ? TAGS.filter((tag) => tag.slug === slug).map(({ name, note }) => ({
        name,
        note,
      }))
    : [{ name: String(bucketNameOf(bucket, slug)), note: null }];
}
