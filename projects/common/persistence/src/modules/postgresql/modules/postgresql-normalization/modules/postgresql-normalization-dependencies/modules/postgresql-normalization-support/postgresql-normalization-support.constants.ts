import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** What grouping by a determinant alone gives. */
export const POSTGRES_NORMALIZATION_SUPPORT_SCHEMA = z.tuple([
  z.object({ groups: z.number(), rows: z.number() }),
]);
