import { z } from "zod";

import type { QuerySqlOperator, QuerySqlType } from "../../query-sql.types";

// 🔐 Private Constants

/** Decimal text only: `Number` also reads `0x10`, which DuckDB refuses. */
const DECIMAL = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;

/** A day, maybe with a time, as either engine writes it. */
const TIMESTAMP =
  /^\d{4}-\d{2}-\d{2}(?:[ T](?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-]\d{2}(?::?\d{2})?)?)?$/;

/** A day after year 0000, which Postgres does not have. */
const DAY = z.iso.date().refine((value) => !value.startsWith("0000"));

// 🔑 Public Constants

/** The text a reader's value of each type must be. */
export const QUERY_SQL_VALUE_SCHEMAS: Readonly<
  Record<QuerySqlType, z.ZodType<string>>
> = {
  bigint: z
    .string()
    // Aborting, since `BigInt` throws on other text.
    .regex(/^-?\d+$/, { abort: true })
    .refine((value) => BigInt.asIntN(64, BigInt(value)) === BigInt(value)),
  boolean: z.enum(["false", "true"]),
  date: DAY,
  "double precision": z
    .string()
    .regex(DECIMAL, { abort: true })
    .refine((value) => Number.isFinite(Number(value))),
  // Neither database takes a null byte.
  text: z.string().refine((value) => !value.includes("\0")),
  timestamptz: z
    .string()
    .regex(TIMESTAMP, { abort: true })
    .refine((value) => DAY.safeParse(value.slice(0, 10)).success),
  uuid: z.guid(),
};

/** The types whose values are ordered, so ranges apply. */
export const QUERY_SQL_ORDERED_TYPES: ReadonlySet<QuerySqlType> = new Set([
  "bigint",
  "date",
  "double precision",
  "timestamptz",
]);

/** The comparison of each one-bound operator. */
export const QUERY_SQL_COMPARISONS: Partial<Record<QuerySqlOperator, string>> =
  {
    "at-least": ">=",
    "at-most": "<=",
    "greater-than": ">",
    "less-than": "<",
  };

/** Each text operator's term, the value never read as a pattern. */
export const QUERY_SQL_TEXT_TERMS: Partial<
  Record<QuerySqlOperator, (column: string, value: string) => string>
> = {
  contains: (column, value) => `strpos(lower(${column}), lower(${value})) > 0`,
  "starts-with": (column, value) =>
    `starts_with(lower(${column}), lower(${value}))`,
};
