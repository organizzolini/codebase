import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Why columns of types such as `json` and `point` are not tested. */
export const POSTGRES_NORMALIZATION_INCOMPARABLE_REASON =
  "a type that Postgres cannot compare";

/** Postgres's code for a query canceled, as by the statement timeout. */
export const POSTGRES_NORMALIZATION_TIMEOUT_CODE = "57014";

/** Why a test could not run, by Postgres's error code. */
export const POSTGRES_NORMALIZATION_UNTESTED_REASONS: ReadonlyMap<
  string,
  string
> = new Map([
  ["42804", POSTGRES_NORMALIZATION_INCOMPARABLE_REASON],
  ["42883", POSTGRES_NORMALIZATION_INCOMPARABLE_REASON],
  [
    POSTGRES_NORMALIZATION_TIMEOUT_CODE,
    "a query reached the statement timeout",
  ],
]);

/** An error of Postgres, whatever wraps it. */
export const POSTGRES_NORMALIZATION_ERROR_SCHEMA = z.object({
  code: z.string(),
});

/** The result of counting a table's rows up to a limit. */
export const POSTGRES_NORMALIZATION_COUNT_SCHEMA = z.tuple([
  z.object({ rows: z.number() }),
]);

/** What `EXPLAIN (FORMAT JSON)` says of a plan's rows. */
export const POSTGRES_NORMALIZATION_PLAN_SCHEMA = z.tuple([
  z.object({
    "QUERY PLAN": z.tuple([
      z.object({ Plan: z.object({ "Plan Rows": z.number() }) }),
    ]),
  }),
]);

/** A test Postgres could not run, for a reason that spares the others. */
export class PostgresNormalizationUntestedError extends Error {
  constructor(code: string, reason: string, cause: unknown) {
    super(reason, { cause });
    this.name = PostgresNormalizationUntestedError.name;
    this.code = code;
  }
  readonly code: string;
}
