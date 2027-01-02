import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The least average words of prose, per distinct value. */
export const POSTGRES_NORMALIZATION_PROSE_WORDS = 5;

/** Whether a column reads as prose. */
export const POSTGRES_NORMALIZATION_PROSE_SCHEMA = z.tuple([
  z.object({ prose: z.boolean() }),
]);

/** The repeats in which neither side is empty strings. */
export const POSTGRES_NORMALIZATION_WRITTEN_SCHEMA = z.tuple([
  z.object({ repeats: z.number() }),
]);
