import { ATTRIBUTES, BUCKETS } from "@codebase/enumerrans-core";
import { QUERY_SQL_OTHER } from "@codebase/persistence";

import {
  bucketKeyOf,
  isEnabled,
} from "./modules/numbers-map/numbers-map.utilities";

// 🌎 Public Functions

/**
 * A level's own chosen headings' slugs, in the level's order, `other` last:
 * empty for none chosen, undefined when the chosen can have no heading.
 */
export function chosenSlugsOf(
  level: string,
  chosenHeadings: readonly string[],
): string[] | undefined {
  const own = chosenHeadings
    .filter((heading) => heading.startsWith(`${level}/`))
    .map((heading) => heading.slice(level.length + 1));
  if (own.length === 0) return [];

  const bucket = BUCKETS.find(({ slug }) => slug === level);
  if (bucket !== undefined) {
    const rankOf = (slug: string): number =>
      slug === QUERY_SQL_OTHER
        ? Number.MAX_SAFE_INTEGER
        : bucketKeyOf(bucket, slug);

    return own.toSorted((first, second) => rankOf(first) - rankOf(second));
  }

  const attribute = ATTRIBUTES.find((candidate) => candidate.slug === level);
  const values =
    attribute !== undefined && "values" in attribute ? attribute.values : [];
  // The attribute's order, `other` last.
  const listed = [
    ...values.filter((slug) => own.includes(slug) && isEnabled(slug)),
    ...(own.includes(QUERY_SQL_OTHER) ? [QUERY_SQL_OTHER] : []),
  ];

  return listed.length === 0 ? undefined : listed;
}

/** A `group/filter` heading as the builder reads it. */
export function headingOf(heading: string): { field: string; value: string } {
  const [field = "", value = ""] = heading.split("/");

  return { field, value };
}

/** The total a statement repeats on each of its rows. */
export function totalOf(rows: readonly { total: number }[]): number {
  return Math.max(0, ...rows.map(({ total }) => total));
}

// 🔏 Private Functions
