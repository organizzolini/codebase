import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Larger tables are first read through a small sample. */
export const POSTGRES_NORMALIZATION_DISCARD_MINIMUM_ROWS = 100_000;

/** Rows of the sample that rules out dependencies. */
export const POSTGRES_NORMALIZATION_DISCARD_ROWS = 10_000;

/** Share of a sample's rows that, once contradicting, rule out near. */
export const POSTGRES_NORMALIZATION_DISCARD_SHARE = 0.2;

/** The least average rows per distinct value of a determinant. */
export const POSTGRES_NORMALIZATION_MINIMUM_SUPPORT = 2;

/** What grouping by a determinant gives; sums are null without repeats. */
export const POSTGRES_NORMALIZATION_MEASURE_SCHEMA = z.tuple([
  z.object({
    excesses: z.array(z.number().nullable()),
    repeatedGroups: z.number(),
    repeatedRows: z.number(),
    repeats: z.array(z.number().nullable()),
    rows: z.number(),
  }),
]);

/** Whether a column holds free text. */
export const POSTGRES_NORMALIZATION_FREE_TEXT_SCHEMA = z.tuple([
  z.object({ isFreeText: z.boolean() }),
]);

/** The least average words of free text, per distinct value. */
export const POSTGRES_NORMALIZATION_FREE_TEXT_WORDS = 5;

/** What grouping by a determinant alone gives. */
export const POSTGRES_NORMALIZATION_GROUPS_SCHEMA = z.tuple([
  z.object({ groups: z.number(), rows: z.number() }),
]);

/** Why a sample could not judge what its rows do not contradict. */
export const POSTGRES_NORMALIZATION_UNREPEATED_REASON =
  "too few repeated values in the sample";

/** How the values of one dependent are spread. */
export const POSTGRES_NORMALIZATION_SPREAD_SCHEMA = z.tuple([
  z.object({
    commonest: z.number(),
    purity: z.number(),
    spread: z.number(),
    values: z.number(),
  }),
]);
