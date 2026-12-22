import type { MEASURES, METRICS } from "@codebase/enumerrans-core";

// 🏷️ Types

/** What names and notes one heading's filter. */
export interface HeadingLabel {
  readonly end: null | number;
  /** The members column the group slices, null for a tag or number group. */
  readonly field: null | string;
  readonly group: string;
  readonly name: null | string;
  readonly note: null | string;
  readonly slug: string;
  readonly start: null | number;
  readonly value: null | number;
}

/** A measure, from the catalog. */
export type MeasureDefinition = (typeof MEASURES)[number];

/** A metric, from the catalog. */
export type MetricDefinition = (typeof METRICS)[number];

/** A metric's formula. */
export type MetricNode = MetricDefinition["expression"];
