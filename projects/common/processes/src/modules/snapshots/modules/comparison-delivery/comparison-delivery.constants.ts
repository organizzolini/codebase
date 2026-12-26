import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** What the most-characters option accepts. */
export const maximumCharactersSchema = z.coerce
  .number()
  .int()
  .positive()
  .optional();
