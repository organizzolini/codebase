import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** How two lists pair up, `lefts` and `rights` summed over the groups. */
export const POSTGRES_NORMALIZATION_LISTS_SCHEMA = z.tuple([
  z.object({
    complete: z.boolean(),
    crossed: z.boolean(),
    groups: z.number(),
    lefts: z.number(),
    rights: z.number(),
    rows: z.number(),
  }),
]);
