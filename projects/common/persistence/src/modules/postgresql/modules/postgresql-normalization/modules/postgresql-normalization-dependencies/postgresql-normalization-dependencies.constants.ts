import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Larger tables are first read through a small sample. */
export const POSTGRES_NORMALIZATION_DISCARD_MINIMUM_ROWS = 100_000;

/** Rows of the sample that rules out dependencies. */
export const POSTGRES_NORMALIZATION_DISCARD_ROWS = 10_000;

/** A small sample rules out scores below this, far from near. */
export const POSTGRES_NORMALIZATION_DISCARD_SCORE = 0.5;

/** The least μ+ of a near dependency. */
export const POSTGRES_NORMALIZATION_NEAR_SCORE = 0.95;

/** What grouping by a determinant gives; sums are null without rows. */
export const POSTGRES_NORMALIZATION_MEASURE_SCHEMA = z.tuple([
  z.object({
    excesses: z.array(z.number().nullable()),
    groups: z.number(),
    repeats: z.array(z.number().nullable()),
    rows: z.number(),
  }),
]);

/** How the values of one dependent are spread. */
export const POSTGRES_NORMALIZATION_SPREAD_SCHEMA = z.tuple([
  z.object({ purity: z.number(), spread: z.number(), values: z.number() }),
]);
