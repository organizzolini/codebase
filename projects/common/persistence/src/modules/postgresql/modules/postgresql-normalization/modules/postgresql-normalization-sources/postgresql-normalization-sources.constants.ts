import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** An error standing for several, one per address of a host. */
export const POSTGRES_NORMALIZATION_ERRORS_SCHEMA = z.object({
  errors: z.array(z.unknown()),
});
