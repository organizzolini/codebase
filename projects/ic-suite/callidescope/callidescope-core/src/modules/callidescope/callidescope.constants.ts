import {
  ConfigurationFileNotFoundError,
  InputError,
  UnknownConfigurationFileTypeError,
} from "@callidescope/interface";

import type { RunRejection } from "./callidescope.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Whether a `new` expression pushes a frame; constructors do real work. */
export const INCLUDE_CONSTRUCTOR_EDGES = true;

/** Reads a refusal the reader can fix into a rejection; a tool fault is nothing. */
export const readRejection = (error: unknown): RunRejection | undefined => {
  if (error instanceof InputError) {
    return { kind: "command-line", reasons: [error.message] };
  }

  return error instanceof ConfigurationFileNotFoundError ||
    error instanceof UnknownConfigurationFileTypeError
    ? { kind: "configuration", reasons: [error.message] }
    : undefined;
};
