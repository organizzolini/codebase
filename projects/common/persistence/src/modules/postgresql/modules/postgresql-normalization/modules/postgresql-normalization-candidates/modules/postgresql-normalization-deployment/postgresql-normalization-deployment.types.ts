import type { PostgresNormalizationScope } from "../../../../postgresql-normalization.types";

// 🏷️ Types

/** A scope, parted by what the database holding the rows has. */
export interface PostgresNormalizationDeployment {
  /** What its rows can test, tables without the columns missing there. */
  readonly tested: PostgresNormalizationScope;

  /** The rest, and why. */
  readonly untested: PostgresNormalizationScope;
}

/** Columns that a test reads of one table. */
export interface PostgresNormalizationNeed {
  readonly columns: readonly string[];

  /** Schema-qualified. */
  readonly table: string;
}

/** The columns of every table that is there and may be read. */
export type PostgresNormalizationThere = ReadonlyMap<
  string,
  ReadonlySet<string>
>;
