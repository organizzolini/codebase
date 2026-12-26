import {
  BELOW_ONE,
  bucketBoundsOf,
  CARRIED_BRANCHES,
  childrenOf,
  MEASURES,
  POWER_OF_TEN_STARTS,
  TAGS,
} from "@codebase/enumerrans-core";
import { QUERY_SQL_OTHER } from "@codebase/persistence";

import { fieldOf } from "../../../requests/requests.utilities";

import { rangeSql } from "./modules/fraction/fraction.utilities";

import type {
  MeasureDefinition,
  MetricDefinition,
  MetricNode,
} from "../../../requests/requests.types";
import type { BucketBounds, BucketDefinition } from "@codebase/enumerrans-core";
import type {
  QuerySqlBinder,
  QuerySqlCondition,
  QuerySqlMetric,
  QuerySqlStorage,
} from "@codebase/persistence";

// 🌎 Public Functions

/** The bounds of the bucket at `start`. @throws RangeError when none starts there. */
export function boundsAt(
  bucket: BucketDefinition,
  start: string,
): BucketBounds {
  const bounds = bucketBoundsOf(bucket, start);
  if (bounds === undefined) {
    throw new RangeError(`No bucket of ${bucket.slug} starts at ${start}.`);
  }

  return bounds;
}

/** The rank of the bucket at `start`, as `bucketRankSql` computes it. */
export function bucketKeyOf(bucket: BucketDefinition, start: string): number {
  const bounds = boundsAt(bucket, start);

  // `below-1` has no start, and ranks 0.
  return Math.round((bounds.start ?? 0) * (isFractional(bucket) ? 10 : 1));
}

/** The start of a number `n`'s bucket, in tenths for a fraction. */
export function bucketRankSql(bucket: BucketDefinition): string {
  const column = `n."${columnOf(bucket)}"`;

  if (bucket.kind === "power-of-ten") {
    const cases = POWER_OF_TEN_STARTS.slice(1).map(
      (next, index) =>
        `when ${column} < ${String(next)} then ${String(POWER_OF_TEN_STARTS[index])}`,
    );

    return `(case when ${column} is null then null ${cases.join(" ")} else ${String(POWER_OF_TEN_STARTS.at(-1))} end)::bigint`;
  }
  if (!isFractional(bucket)) {
    return `(${column} - ${column} % ${String(bucket.width)})::bigint`;
  }

  const step = String(Math.round(bucket.width * 10));
  const steps = dividedSql(
    `(n."abundancy_numerator" * 10)`,
    `(n."abundancy_denominator" * ${step})`,
  );

  return `${steps} * ${step}`;
}

/** A rank's heading slug: its start as `bucketBoundsOf` accepts it, or `other`. */
export function bucketSlugSql(
  bucket: BucketDefinition,
  rank = `g."rank"`,
): string {
  let start = `${rank}::text`;

  if (bucket.kind === "power-of-ten") {
    start = `case when ${rank} = 0 then '${BELOW_ONE}' else ${rank}::text end`;
  } else if (isFractional(bucket)) {
    const tenth = bucket.width < 1 ? ` || '-' || (${rank} % 10)::text` : "";
    start = `${dividedSql(rank, "10")}::text${tenth}`;
  }

  return `coalesce(${start}, '${QUERY_SQL_OTHER}')`;
}

/** A bucket set: `IS` picks its buckets, and it groups by their ranks. */
export function bucketStorage(bucket: BucketDefinition): QuerySqlStorage {
  return {
    filter: async ({ values }, binder) => {
      const sql = await Promise.resolve(bucketSql(bucket, values, binder));

      return sql;
    },
    headings: () => bucketRankSql(bucket),
    kind: "custom",
    slug: (rank) => bucketSlugSql(bucket, rank),
  };
}

/**
 * The tags to read for numbers under `slug`: a branch no number carries holds
 * only its children's, and a disabled one no number.
 */
export function carriedTagsOf(slug: string): string[] {
  const children = childrenOf(slug);
  if (children.length === 0 || CARRIED_BRANCHES.includes(slug)) return [slug];

  return enabledChildrenOf(slug).flatMap((child) => carriedTagsOf(child));
}

/** The number column a bucket set reads. */
export function columnOf(bucket: BucketDefinition): string {
  return fieldOf(bucket.field).column;
}

/** A branch's children that may hold numbers, in rank order. */
export function enabledChildrenOf(branch: string): string[] {
  return childrenOf(branch).filter((child) => isEnabled(child));
}

/** A number attribute: compared exactly, and sorted by its column. */
export function fieldStorage(column: string): QuerySqlStorage {
  return {
    filter: async ({ operator, values }, binder) => {
      const sql = await Promise.resolve(
        numberSql(column, { operator, values }, binder),
      );

      return sql;
    },
    kind: "custom",
    sortKey: () => `n."${column}"`,
  };
}

/** Whether a tag may hold numbers. */
export function isEnabled(slug: string): boolean {
  return !TAGS.some((tag) => tag.slug === slug && tag.isDisabled);
}

/** Whether a bucket set's starts are tenths. */
export function isFractional(bucket: BucketDefinition): boolean {
  return fieldOf(bucket.field).isFractional === true;
}

/** The measures the metrics read over a column, each once; `count` reads none. */
export function measuresReadBy(
  metrics: readonly MetricDefinition[],
): MeasureDefinition[] {
  const read = new Set(
    metrics.flatMap(({ expression }) => measureSlugsOf(expression)),
  );

  return MEASURES.filter(
    ({ aggregate, slug }) => aggregate !== null && read.has(slug),
  );
}

/** A metric as the builder measures it: its measures and its formula. */
export function metricOf(metric: MetricDefinition): QuerySqlMetric {
  return {
    measures: measuresReadBy([metric]).flatMap(
      ({ aggregate, expression, slug }) =>
        aggregate === null
          ? []
          : [{ aggregate, name: slug, sql: `n."${String(expression)}"` }],
    ),
    slug: metric.slug,
    sql: metricSql(metric.expression),
  };
}

/** A metric's formula over the measures, null where a divisor is zero. */
export function metricSql(node: MetricNode): string {
  if (node.kind === "measure") {
    return `"${node.measure}"::double precision`;
  }

  return `(${node.operands
    .map((operand) => metricSql(operand))
    .reduce((dividend, divisor) => `${dividend} / nullif(${divisor}, 0)`)})`;
}

/** The column of `n` that is true for a tag. */
export function tagColumnOf(slug: string): string {
  return slug.replaceAll("-", "_");
}

/**
 * An attribute's values as flags. Grouped by, one no number carries reads its
 * children. Headings and sorting take the values that may hold numbers.
 */
export function valuesStorage(
  slug: string,
  values: readonly string[],
  isGrouped: boolean,
): QuerySqlStorage {
  return {
    columnOf: (value) => {
      if (!values.includes(value)) {
        throw new RangeError(`${value} is not a value of ${slug}.`);
      }
      const terms = (isGrouped ? carriedTagsOf(value) : [value]).map(
        (tag) => `n."${tagColumnOf(tag)}"`,
      );

      return terms.length === 0 ? "false" : `(${terms.join(" or ")})`;
    },
    kind: "flags",
    values: values.filter((value) => isEnabled(value)),
  };
}

// 🔏 Private Functions

/** Numbers in any of a bucket set's picked buckets, `other` being none. */
function bucketSql(
  bucket: BucketDefinition,
  values: readonly string[],
  binder: QuerySqlBinder,
): string {
  const column = columnOf(bucket);
  const terms = values.map((value) => {
    if (value === QUERY_SQL_OTHER) return `n."${column}" is null`;

    const { end, start } = boundsAt(bucket, value);

    // A bucket stops short of its end.
    return rangeSql(
      column,
      {
        end: String(end),
        isEndIncluded: false,
        isStartIncluded: true,
        start: start === undefined ? "" : String(start),
      },
      binder,
    );
  });

  return `(${terms.join(" or ")})`;
}

/**
 * `top` over `bottom`, rounded down. DuckDB's `/` divides no integers, and
 * pg_duckdb drops needless casts.
 */
function dividedSql(top: string, bottom: string): string {
  return `((${top} - ${top} % ${bottom})::double precision / ${bottom})::bigint`;
}

/** The slugs of the measures a metric's formula reads. */
function measureSlugsOf(node: MetricNode): string[] {
  return node.kind === "measure"
    ? [node.measure]
    : node.operands.flatMap((operand) => measureSlugsOf(operand));
}

/** A number attribute's comparison, each through one exact range. */
function numberSql(
  column: string,
  { operator, values }: Pick<QuerySqlCondition, "operator" | "values">,
  binder: QuerySqlBinder,
): string {
  const within = (
    start: string,
    end: string,
    [isStartIncluded, isEndIncluded] = [true, true],
  ): string =>
    rangeSql(column, { end, isEndIncluded, isStartIncluded, start }, binder);
  // Built only where compared, so an unused value is never bound.
  const equal = (): string =>
    values.map((value) => within(value, value)).join(" or ");
  const [first = "", second = ""] = values;
  if (operator === "is") return `(${equal()})`;
  if (operator === "any") {
    const held = `n."${column}" is not null`;

    return values.length === 0 ? held : `(${held} and not (${equal()}))`;
  }
  if (operator === "between") return within(first, second);
  if (operator === "at-least") return within(first, "");
  if (operator === "greater-than") return within(first, "", [false, true]);
  if (operator === "at-most") return within("", first);

  return within("", first, [true, false]);
}
