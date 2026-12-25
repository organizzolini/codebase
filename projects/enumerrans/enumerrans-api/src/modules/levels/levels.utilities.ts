import { bucketNameOf, BUCKETS, TAGS } from "@codebase/enumerrans-core";

import { OTHER } from "../requests/requests.constants";

import type { LevelRow } from "../numbers-query/numbers-query.types";
import type { MetricDefinition } from "../requests/requests.types";
import type { GraphQLData, Heading } from "@codebase/interface";

// 🌎 Public Functions

/** A level's rows as headings, named from its bucket set or branch. */
export function headingsOf(
  rows: readonly (Partial<LevelRow> & Pick<LevelRow, "count" | "slug">)[],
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
