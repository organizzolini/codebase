import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";

// 🏷️ Types

/** Runs the SQL of a table's tests. */
export interface PostgresNormalizationQuery extends PostgresQuery {
  /** When the table's time is up, in milliseconds since 1970. */
  readonly end?: number;
}

/** What to select a table's rows from, whole or as a sample. */
export interface PostgresNormalizationSource {
  /** Values of the placeholders in `sql`, numbered from `$1`. */
  readonly parameters: readonly unknown[];

  /** Whether `sql` leaves rows out. */
  readonly sampled: boolean;

  /** Rows the sample holds, once counted. */
  readonly sampledRows?: number;

  /** The item of a `FROM` clause, quoted. */
  readonly sql: string;

  /** Rows of the whole table, possibly estimated when `sampled`. */
  readonly tableRows: number;
}
