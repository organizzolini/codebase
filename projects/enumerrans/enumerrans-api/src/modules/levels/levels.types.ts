import type { MEASURES, METRICS } from "@codebase/enumerrans-core";

// 🏷️ Types

/** A measure, from the catalog. */
export type MeasureDefinition = (typeof MEASURES)[number];

/** A metric, from the catalog. */
export type MetricDefinition = (typeof METRICS)[number];

/** A metric's formula. */
export type MetricNode = MetricDefinition["expression"];
