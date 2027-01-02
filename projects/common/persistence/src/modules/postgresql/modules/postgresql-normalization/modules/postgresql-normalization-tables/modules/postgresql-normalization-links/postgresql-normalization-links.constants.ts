import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** What comparing the rows of a link gives. */
export const POSTGRES_NORMALIZATION_LINK_SCHEMA = z.tuple([
  z.object({
    agreeing: z.number(),
    commonest: z.number(),
    filled: z.number(),
    rows: z.number(),
  }),
]);
