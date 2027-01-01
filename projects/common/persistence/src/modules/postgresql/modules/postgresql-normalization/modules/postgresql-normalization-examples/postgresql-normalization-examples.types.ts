import type { POSTGRES_NORMALIZATION_EXAMPLES_SCHEMA } from "./postgresql-normalization-examples.constants";
import type { z } from "zod";

// 🏷️ Types

/** One determinant whose rows disagree. */
export type PostgresNormalizationExample = z.infer<
  typeof POSTGRES_NORMALIZATION_EXAMPLES_SCHEMA
>[number];
