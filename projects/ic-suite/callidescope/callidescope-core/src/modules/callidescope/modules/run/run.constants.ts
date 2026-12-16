import {
  ConfigurationFileNotFoundError,
  InputError,
  UnknownConfigurationFileTypeError,
} from "@callidescope/interface";

import type { RunRejection } from "./run.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Joins one sentence per unresolved address into one refusal, numbered so each
 * problem is distinct. A lone problem stays unnumbered.
 */
export const joinUnresolvedDescriptions = (
  descriptions: readonly string[],
): string => {
  const [only] = descriptions;

  if (only !== undefined && descriptions.length === 1) {
    return only;
  }

  const numbered = descriptions
    .map((description, index) => `(${String(index + 1)}) ${description}`)
    .join(" ");

  return `${String(descriptions.length)} declared entry points did not resolve. ${numbered}`;
};

/**
 * Reads a refusal the reader can act on into a rejection, or nothing for the tool's
 * own fault. A refused prompt or flag is the command line's; a configuration file
 * that is missing or of an unknown type is the configuration's.
 */
export const readRejection = (error: unknown): RunRejection | undefined => {
  if (error instanceof InputError) {
    return { kind: "command-line", reasons: [error.message] };
  }

  return error instanceof ConfigurationFileNotFoundError ||
    error instanceof UnknownConfigurationFileTypeError
    ? { kind: "configuration", reasons: [error.message] }
    : undefined;
};
