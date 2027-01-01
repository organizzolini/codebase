import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The fewest groups with several values of both lists that show a rule. */
export const POSTGRES_NORMALIZATION_CROSSED_MINIMUM = 2;

/** How two lists pair up, `lefts` and `rights` summed over the groups. */
export const POSTGRES_NORMALIZATION_LISTS_SCHEMA = z.tuple([
  z.object({
    complete: z.boolean(),
    /** Groups with several values of both lists. */
    crossed: z.number(),

    crossedRows: z.number(),
    groups: z.number(),
    lefts: z.number(),

    /** Pairings that no value needs to appear, summed. */
    open: z.number(),

    rights: z.number(),
    rows: z.number(),
  }),
]);
