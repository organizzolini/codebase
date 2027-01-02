import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** How long one query may take. */
export const POSTGRES_NORMALIZATION_STATEMENT_MILLISECONDS = 60_000;

/** How long the tests of one table may take together. */
export const POSTGRES_NORMALIZATION_TABLE_MILLISECONDS = 120_000;

/** Opens a transaction that cannot write and sees one moment. */
export const POSTGRES_NORMALIZATION_BEGIN_SQL: readonly string[] = [
  "BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY",
  `SET LOCAL statement_timeout = '${POSTGRES_NORMALIZATION_STATEMENT_MILLISECONDS / 1000}s'`,
  // So a migration at work costs its own table only, and not a minute each.
  "SET LOCAL lock_timeout = '5s'",
  // A run may keep one of a server's processors busy, and never more.
  "SET LOCAL max_parallel_workers_per_gather = 0",
];

/** The highest chance of luck that still confirms a finding. */
export const POSTGRES_NORMALIZATION_MAXIMUM_LUCK = 0.001;

/** Larger tables are read through a sample of about this size. */
export const POSTGRES_NORMALIZATION_MAXIMUM_ROWS = 1_000_000;

/** The least score, or share of agreeing rows, of what almost holds. */
export const POSTGRES_NORMALIZATION_NEAR_SCORE = 0.95;

/** What a query returns, each row checked by its reader. */
export const POSTGRES_NORMALIZATION_ROWS_SCHEMA = z.array(z.unknown());

/** Options that cannot be used, or that name what the database lacks. */
export class PostgresqlNormalizationOptionsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = PostgresqlNormalizationOptionsError.name;
  }
}
