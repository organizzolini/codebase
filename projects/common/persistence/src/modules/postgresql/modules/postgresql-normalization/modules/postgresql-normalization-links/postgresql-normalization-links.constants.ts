import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** What comparing the rows of a link gives. */
export const POSTGRES_NORMALIZATION_LINK_SCHEMA = z.tuple([
  z.object({
    agreeing: z.number(),
    blank: z.number(),
    commonest: z.number(),
    filled: z.number(),
    rows: z.number(),
  }),
]);

/** The least share of agreeing rows of a near link. */
export const POSTGRES_NORMALIZATION_NEAR_SHARE = 0.95;
