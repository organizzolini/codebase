import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** What the most-characters option accepts. */
export const maximumCharactersSchema = z.coerce
  .number()
  .int()
  .positive()
  .optional();

/** Printed when two refs have the same dependencies. */
export const NOTHING_CHANGED = "No dependencies changed.\n";
