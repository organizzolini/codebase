import type { PostgresNormalizationCandidate } from "../../../../postgresql-normalization.types";
import type { PostgresNormalizationTableTest } from "../../postgresql-normalization-tables.types";

// 🏷️ Types

/** A table that may be a join of smaller ones. */
export type PostgresNormalizationJoinDependency = Extract<
  PostgresNormalizationCandidate,
  { readonly kind: "join-dependency" }
>;

/** One table whose join is tested. */
export interface PostgresNormalizationJoinTest {
  /** Those that every join must give back. */
  readonly columns: readonly string[];

  /** Defines `source` in SQL, the rows that are tested. */
  readonly rows: string;

  readonly test: PostgresNormalizationTableTest;
}
