import type { PostgresNormalizationForeignKey } from "../../../../postgresql-normalization.types";

// 🏷️ Types

/** Columns that a test reads of one table. */
export interface PostgresNormalizationNeed {
  readonly columns: readonly string[];

  /** Schema-qualified. */
  readonly table: string;
}

/** Foreign keys followed one after another from a table. */
export interface PostgresNormalizationRoute {
  /** The table the last key points to. */
  readonly end: string;

  /** The tables before `end`, the first one included. */
  readonly passed: string[];

  readonly path: PostgresNormalizationForeignKey[];
}
