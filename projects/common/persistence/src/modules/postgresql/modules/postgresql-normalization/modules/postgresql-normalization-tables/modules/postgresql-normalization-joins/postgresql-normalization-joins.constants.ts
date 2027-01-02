import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The fewest columns of a part, since one alone joins nothing. */
export const POSTGRES_NORMALIZATION_COMPONENT_MINIMUM = 2;

/** Whether joining a table's parts gives back its rows and no other. */
export const POSTGRES_NORMALIZATION_JOINED_SCHEMA = z.tuple([
  z.object({ isSame: z.boolean() }),
]);

/** Whether every column repeats in rows enough for parts to be shared. */
export const POSTGRES_NORMALIZATION_REPEATING_SCHEMA = z.tuple([
  z.object({ isRepeating: z.boolean() }),
]);

/** How often the rows share what the parts hold of them. */
export const POSTGRES_NORMALIZATION_SHARED_SCHEMA = z.tuple([
  z.object({
    /** Distinct rows of each part. */
    distinct: z.array(z.number()),

    /** Rows every part of which an earlier row holds too. */
    repeated: z.number(),

    rows: z.number(),

    /** Rows every part of which another row holds too. */
    shared: z.number(),
  }),
]);
