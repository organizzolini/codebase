import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** How many rows agree with their parent, and with chance. */
export const POSTGRES_NORMALIZATION_COPY_SCHEMA = z.tuple([
  z.object({
    agreeing: z.number(),
    commonest: z.number(),
    filled: z.number(),
    rows: z.number(),
  }),
]);

/** The least share of agreeing rows of a near link. */
export const POSTGRES_NORMALIZATION_NEAR_SHARE = 0.95;

/** How many rows reach the same target by both paths. */
export const POSTGRES_NORMALIZATION_SHORTCUT_SCHEMA = z.tuple([
  z.object({ agreeing: z.number(), rows: z.number(), targets: z.number() }),
]);

/** Copies must match in more than this share of rows. */
export const POSTGRES_NORMALIZATION_SNAPSHOT_SHARE = 0.5;

/** How many parents hold their number of children. */
export const POSTGRES_NORMALIZATION_TOTAL_SCHEMA = z.tuple([
  z.object({
    agreeing: z.number(),
    parents: z.number(),
    rows: z.number(),
    totals: z.number(),
  }),
]);
