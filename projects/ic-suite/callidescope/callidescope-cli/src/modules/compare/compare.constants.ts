import { z } from "zod";

import type { CallidescopeComparison } from "@callidescope/interface";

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

/** The text to publish: empty when nothing changed, and a refusal when changes did not fit. */
export const readReport = (args: {
  comparison: CallidescopeComparison;
  markdown: string;
  maximumCharacters: number | undefined;
}): string => {
  const { comparison, markdown, maximumCharacters } = args;

  if (markdown !== "") {
    return `${markdown}\n`;
  }

  const changed = [
    comparison.created,
    comparison.deleted,
    comparison.unresolved,
    comparison.updated,
  ].some((rows) => rows.length > 0);

  // Only a limit leaves changes with no report, and that must not read as none.
  if (changed && maximumCharacters !== undefined) {
    throw new Error(
      `--maximum-characters ${maximumCharacters} is too small to hold any of the report.`,
    );
  }

  return "";
};
