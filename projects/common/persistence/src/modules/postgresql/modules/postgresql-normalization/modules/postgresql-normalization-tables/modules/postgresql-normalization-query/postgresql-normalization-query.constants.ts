import { z } from "zod";

import { POSTGRES_NORMALIZATION_TABLE_MILLISECONDS } from "../../../../postgresql-normalization.constants";

// 🔐 Private Constants

/** Why a table that stayed locked is not tested. */
const POSTGRES_NORMALIZATION_LOCKED_REASON = "another session kept it locked";

/** Why a test that outgrew the server's disk allowance is not done. */
const POSTGRES_NORMALIZATION_DISK_REASON =
  "a test needs more temporary disk space than the server allows";

/** Why a test whose query was stopped is not done. */
const POSTGRES_NORMALIZATION_CANCELED_REASON =
  "a query was canceled, for example by the statement timeout";

// 🔑 Public Constants

/** Why columns of types such as `json` and `point` are not tested. */
export const POSTGRES_NORMALIZATION_INCOMPARABLE_REASON =
  "a type that Postgres cannot compare";

/** Why an empty table is not tested. */
export const POSTGRES_NORMALIZATION_EMPTY_REASON = "it holds no rows";

/** Why a table whose sample came back empty is not tested. */
export const POSTGRES_NORMALIZATION_EMPTY_SAMPLE_REASON =
  "a sample of it held no rows";

/** Why a table that another session altered or dropped is not tested. */
export const POSTGRES_NORMALIZATION_CHANGED_REASON =
  "it changed while the run was going on";

/** Postgres's error code for a canceled query. */
export const POSTGRES_NORMALIZATION_CANCELED_CODE = "57014";

/** What a table's time did not suffice for, and why. */
export const POSTGRES_NORMALIZATION_LATE_REASON = `some of its tests, since a table gets ${POSTGRES_NORMALIZATION_TABLE_MILLISECONDS / 60_000} minutes`;

/** Why a test could not run, by Postgres's error code. */
export const POSTGRES_NORMALIZATION_UNTESTED_REASONS: ReadonlyMap<
  string,
  string
> = new Map([
  ["42P01", POSTGRES_NORMALIZATION_CHANGED_REASON],
  ["42P22", "columns whose collations differ"],
  ["55P03", POSTGRES_NORMALIZATION_LOCKED_REASON],
  // The catalog lists readable tables alone, so one made anew lost its grants.
  ["42501", POSTGRES_NORMALIZATION_CHANGED_REASON],
  ["42703", POSTGRES_NORMALIZATION_CHANGED_REASON],
  ["42804", POSTGRES_NORMALIZATION_INCOMPARABLE_REASON],
  ["42883", POSTGRES_NORMALIZATION_INCOMPARABLE_REASON],
  ["53400", POSTGRES_NORMALIZATION_DISK_REASON],
  [
    POSTGRES_NORMALIZATION_CANCELED_CODE,
    POSTGRES_NORMALIZATION_CANCELED_REASON,
  ],
]);

/** Reasons that another run may not meet, so they prove nothing. */
export const POSTGRES_NORMALIZATION_PASSING_REASONS: ReadonlySet<string> =
  new Set([
    POSTGRES_NORMALIZATION_CANCELED_REASON,
    POSTGRES_NORMALIZATION_CHANGED_REASON,
    POSTGRES_NORMALIZATION_DISK_REASON,
    POSTGRES_NORMALIZATION_EMPTY_SAMPLE_REASON,
    POSTGRES_NORMALIZATION_LATE_REASON,
    POSTGRES_NORMALIZATION_LOCKED_REASON,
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

/** A test that could not run, for a reason that spares the others. */
export class PostgresNormalizationUntestedError extends Error {
  constructor(reason: string, code?: string, cause?: unknown) {
    super(reason, { cause });
    this.name = PostgresNormalizationUntestedError.name;
    this.code = code;
  }

  /** Postgres's error code, when a query failed. */
  readonly code: string | undefined;
}
