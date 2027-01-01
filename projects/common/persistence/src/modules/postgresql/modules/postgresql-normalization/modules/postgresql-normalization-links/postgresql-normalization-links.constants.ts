import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The most likely that luck alone may make every row agree. */
export const POSTGRES_NORMALIZATION_MAXIMUM_LUCK = 0.001;

/** What comparing the rows of a link gives. */
export const POSTGRES_NORMALIZATION_LINK_SCHEMA = z.tuple([
  z.object({
    agreeing: z.number(),
    commonest: z.number(),
    filled: z.number(),
    rows: z.number(),
  }),
]);

/** The least of what luck leaves open that must agree. */
export const POSTGRES_NORMALIZATION_MINIMUM_LIFT = 0.5;

/** The least share of agreeing rows of a near link. */
export const POSTGRES_NORMALIZATION_NEAR_SHARE = 0.95;
