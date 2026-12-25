import { z } from "zod";

// 🔐 Private Constants

/** What `--maximum-characters` accepts. */
const maximumCharactersSchema = z.coerce.number().int().positive().optional();

// 🔑 Public Constants

/** Printed when two refs have the same call stacks. */
export const NOTHING_CHANGED = "No call stacks changed.\n";

/** The limit `--maximum-characters` asked for, or a refusal naming it. */
export const readMaximumCharacters = (
  value: string | undefined,
): number | undefined => {
  const parsed = maximumCharactersSchema.safeParse(value);

  if (!parsed.success) {
    throw new Error(
      `--maximum-characters takes a whole number above zero, not "${String(value)}".`,
    );
  }

  return parsed.data;
};
