import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Printed when a comparison has no project to cover. */
export const NO_AFFECTED_PROJECTS = "No affected projects to compare.\n";

/** What the most-characters option accepts. */
export const maximumCharactersSchema = z.coerce
  .number()
  .int()
  .positive()
  .optional();
