import {
  BELOW_ONE,
  MEASURES,
  POWER_OF_TEN_STARTS,
} from "@codebase/enumerrans-core";

import { OTHER } from "../../../requests/requests.constants";
import { fieldOf } from "../../../requests/requests.utilities";
import { boundsAt, columnOf } from "../filtering-sql/filtering-sql.utilities";

import type {
  MeasureDefinition,
  MetricDefinition,
  MetricNode,
} from "../../../requests/requests.types";
import type { BucketDefinition } from "@codebase/enumerrans-core";

// 🌎 Public Functions

/**
 * The rank of the bucket at `start`, as `bucketRankSql` computes it; null for
 * `other`. @throws RangeError when none starts there.
 */
export function bucketKeyOf(
  bucket: BucketDefinition,
  start: string,
): null | number {
  if (start === OTHER) return null;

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
export function bucketSlugSql(bucket: BucketDefinition): string {
  const rank = `g."rank"`;
  let start = `${rank}::text`;

  if (bucket.kind === "power-of-ten") {
    start = `case when ${rank} = 0 then '${BELOW_ONE}' else ${rank}::text end`;
  } else if (isFractional(bucket)) {
    const tenth = bucket.width < 1 ? ` || '-' || (${rank} % 10)::text` : "";
    start = `${dividedSql(rank, "10")}::text${tenth}`;
  }

  return `coalesce(${start}, '${OTHER}')`;
}

/** The columns of `n` a condition reads. */
export function columnsOf(condition: string): string[] {
  const columns = [...condition.matchAll(/(?<=n\.")\w+(?=")/g)].map(
    ([column]) => column,
  );

  return [...new Set(columns)];
}

/** Whether a bucket set's starts are tenths. */
export function isFractional(bucket: BucketDefinition): boolean {
  return fieldOf(bucket.field).isFractional === true;
}

/**
 * A measure over a heading's `column`, a double: exact to 2^53, never
 * overflowing, and plain in both engines.
 */
export function measureSql(
  { aggregate, slug }: MeasureDefinition,
  column: string,
): string {
  return `${String(aggregate)}(${column})::double precision as "${slug}"`;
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

/** A metric's formula over the measures, null where a divisor is zero. */
export function metricSql(node: MetricNode): string {
  if (node.kind === "measure") {
    return `"${node.measure}"::double precision`;
  }

  return `(${node.operands
    .map((operand) => metricSql(operand))
    .reduce((dividend, divisor) => `${dividend} / nullif(${divisor}, 0)`)})`;
}

/**
 * A measure's part over rows alike: a `sum`, `min` or `max` of these parts is
 * the measure, which no other aggregate is.
 */
export function sumSql(
  { aggregate, expression, slug }: MeasureDefinition,
  rows: string,
): string {
  return `${String(aggregate)}(${rows}."${String(expression)}") as "${slug}"`;
}

// 🔏 Private Functions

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
