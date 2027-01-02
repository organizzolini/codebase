import type { PostgresQuery } from "../../../../../../../postgresql-utilities/postgresql-utilities.types";

// 🏷️ Types

/** Runs the SQL of a table's tests. */
export interface PostgresNormalizationQuery extends PostgresQuery {
  /** When the table's time is up, in milliseconds since 1970. */
  readonly end?: number;
}

/** Rows to select, whole or as a sample. */
export interface PostgresNormalizationSelection {
  /** Values of the placeholders in `sql`, numbered from `$1`. */
  readonly parameters: readonly unknown[];

  /** The item of a `FROM` clause, quoted. */
  readonly sql: string;
}

/** The rows that a table is tested on. */
export interface PostgresNormalizationSource extends PostgresNormalizationSelection {
  /** Rows that `sql` holds. */
  readonly rows: number;

  /** Whether `sql` leaves rows out. */
  readonly sampled: boolean;

  /** Rows of the whole table, possibly estimated when `sampled`. */
  readonly tableRows: number;
}
