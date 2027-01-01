import type { POSTGRES_NORMALIZATION_LISTS_SCHEMA } from "./postgresql-normalization-lists.constants";
import type { z } from "zod";

// 🏷️ Types

/** How two lists pair up. */
export type PostgresNormalizationPairing = z.infer<
  typeof POSTGRES_NORMALIZATION_LISTS_SCHEMA
>[0];
