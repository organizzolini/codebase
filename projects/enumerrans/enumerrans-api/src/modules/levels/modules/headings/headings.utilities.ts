import { FIELDS, MEASURES, METRICS } from "@codebase/enumerrans-core";

import { notFound } from "../../../requests/requests.utilities";

import type {
  HeadingLabel,
  MeasureDefinition,
  MetricDefinition,
  MetricNode,
} from "../../levels.types";
import type { HeadingEntity } from "./headings.entities";
import type { GraphQLData } from "@codebase/interface";
import type { BitmapHeading, BitmapMeasure } from "@codebase/persistence";

// 🌎 Public Functions

/** The headings the bitmap service counted, named, noted and measured by the metrics. */
export function headingsOf(
  headings: readonly BitmapHeading[],
  labels: readonly HeadingLabel[],
  metrics: readonly MetricDefinition[],
): GraphQLData<HeadingEntity>[] {
  const labelsByReference = new Map(
    labels.map((label) => [`${label.group}/${label.slug}`, label]),
  );

  return headings.map(({ count, filter, measures }) => {
    const reference = `${filter.group}/${filter.slug}`;
    const label = labelsByReference.get(reference);

    return {
      count,
      filter: reference,
      metrics: metrics.map(({ expression, slug }) => ({
        slug,
        value: metricValue(expression, measures),
      })),
      name: nameOf(label, filter.slug),
      note: label?.note ?? null,
    };
  });
}

/** A measure's slug as the result key the bitmap service returns it under. */
export function measureName(slug: string): string {
  return slug.replaceAll("-", "_");
}

/** The measures the metrics read, each once, as the bitmap service computes them. */
export function measuresOf(
  metrics: readonly MetricDefinition[],
): BitmapMeasure[] {
  const wanted = new Set(
    metrics.flatMap(({ expression }) => measureSlugsOf(expression)),
  );

  return MEASURES.filter(({ slug }) => wanted.has(slug)).map((measure) =>
    measureOf(measure),
  );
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

/** A metric's value over measured totals; null when a total is missing or a divisor is zero. */
export function metricValue(
  node: MetricNode,
  measures: Readonly<Record<string, null | number>>,
): null | number {
  if (node.kind === "measure") {
    return measures[measureName(node.measure)] ?? null;
  }

  return node.operands
    .map((operand) => metricValue(operand, measures))
    .reduce((numerator, denominator) =>
      numerator === null || denominator === null || denominator === 0
        ? null
        : numerator / denominator,
    );
}

// 🔏 Private Functions

/** The measure as a bitmap measure: a count, or an aggregate of its column. */
function measureOf({
  aggregate,
  expression,
  slug,
}: MeasureDefinition): BitmapMeasure {
  const name = measureName(slug);

  return aggregate === null || expression === null
    ? { aggregate: "count", name }
    : { aggregate, column: expression, name };
}

/** The slugs of the measures a metric's formula reads. */
function measureSlugsOf(node: MetricNode): string[] {
  return node.kind === "measure"
    ? [node.measure]
    : node.operands.flatMap((operand) => measureSlugsOf(operand));
}

/**
 * A heading's name: its tag's, else its value, else its range. An integer range
 * reads as its slug's inclusive bounds, a fractional one as `[start, end)`.
 */
function nameOf(label: HeadingLabel | undefined, slug: string): string {
  if (label === undefined) {
    return slug;
  }
  if (label.name !== null || label.value !== null) {
    return label.name ?? String(label.value);
  }

  const isFractional = FIELDS.some(
    (field) => field.column === label.field && field.isFractional,
  );

  return isFractional
    ? `${String(label.start)}–${String(label.end)}`
    : label.slug.replace("-", "–");
}
