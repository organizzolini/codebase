import { statSync } from "node:fs";
import path from "node:path";

import { z } from "zod";

import { NO_DIRECTORIES } from "../measure/measure.constants";

import type { CompareCommandOptions } from "./compare.types";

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

/** The text to publish. The renderer alone says whether nothing changed (empty) or nothing fit. */
export const readReport = (args: {
  markdown: string | undefined;
  maximumCharacters: number | undefined;
}): string => {
  const { markdown, maximumCharacters } = args;

  if (markdown === undefined) {
    throw new Error(
      `--maximum-characters ${String(maximumCharacters)} is too small to hold any of the report.`,
    );
  }

  return markdown === "" ? "" : `${markdown}\n`;
};

/** Refuses what would compare something other than what was asked, or fail only after comparing. */
export const refuseRequest = (args: {
  options: CompareCommandOptions;
  passedParameters: readonly string[];
}): void => {
  const { directories, output } = args.options;
  const [unexpected] = args.passedParameters;

  if (unexpected !== undefined) {
    throw new Error(
      `compare takes no arguments, so ${unexpected} is refused. Name the ref with --base.`,
    );
  }

  // `-d ""` splits to no names, which would compare every project.
  if (directories?.length === 0) {
    throw new Error(NO_DIRECTORIES);
  }

  if (
    typeof output === "string" &&
    statSync(path.dirname(output), { throwIfNoEntry: false })?.isDirectory() !==
      true
  ) {
    throw new Error(
      `--output is in a folder that does not exist: ${path.dirname(output)}`,
    );
  }
};
