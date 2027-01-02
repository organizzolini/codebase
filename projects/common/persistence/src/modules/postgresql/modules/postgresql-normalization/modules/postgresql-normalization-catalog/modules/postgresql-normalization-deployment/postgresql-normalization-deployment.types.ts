import type { PostgresNormalizationScope } from "../../../../postgresql-normalization.types";

// 🏷️ Types

/** The columns of every table that is there and may be read. */
export type PostgresNormalizationDeployedColumns = ReadonlyMap<
  string,
  ReadonlySet<string>
>;

/** A scope, parted by what the database holding the rows has. */
export interface PostgresNormalizationDeployment {
  /** What its rows can test, tables without the columns missing there. */
  readonly tested: PostgresNormalizationScope;

  /** The rest, and why. */
  readonly untested: PostgresNormalizationScope;
}
