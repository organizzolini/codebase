import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** How much of one value is shown. */
export const POSTGRES_NORMALIZATION_EXAMPLE_CHARACTERS = 80;

/** How many determinants an example shows. */
export const POSTGRES_NORMALIZATION_EXAMPLE_GROUPS = 3;

/** How many values of one determinant an example shows. */
export const POSTGRES_NORMALIZATION_EXAMPLE_VALUES = 5;

/** Determinants whose rows disagree, the most frequent value first. */
export const POSTGRES_NORMALIZATION_EXAMPLES_SCHEMA = z.array(
  z.object({
    counts: z.array(z.number()),
    dependents: z.array(z.string().nullable()),
    determinant: z.array(z.string()),
    values: z.number(),
  }),
);
