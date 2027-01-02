import type { POSTGRESQL_NORMALIZATION_MEASURE_SCHEMA } from "./postgresql-normalization-measure.constants";
import type { z } from "zod";

// 🏷️ Types

/** The options the command line hands over, before validation. */
export type PostgresqlNormalizationMeasureOptions = z.input<
  typeof POSTGRESQL_NORMALIZATION_MEASURE_SCHEMA
>;
