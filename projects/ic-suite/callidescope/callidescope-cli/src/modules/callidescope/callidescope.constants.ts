import { ProgramConfigurationError } from "@callidescope/core";
import {
  ConfigurationFileNotFoundError,
  ConfigurationPathRequiredError,
  InputError,
  ProjectConfigurationError,
  ProjectConfigurationFieldNotPermittedError,
  UnknownConfigurationFileTypeError,
} from "@callidescope/interface";

import type { RunRejection } from "@callidescope/core";

// 🔐 Private Constants

// 🔑 Public Constants

/** Headline an address a lookup could not act on is reported under. */
export const REJECTED_ADDRESS = "🔬 Rejected a callable address";

// 🚫 Refusals

/** Headline a command line the input service refused is reported under. */
export const REJECTED_COMMAND_LINE = "🔬 Rejected the command line";

/** Headline a project whose tsconfig could not be read is reported under. */
export const REJECTED_PROJECT = "🔬 Rejected a project it could not read";

/** Headline a project's own refused configuration file is reported under. */
export const REJECTED_PROJECT_CONFIGURATION =
  "🔬 Rejected a project configuration";

/** Refuses a bare argument, which would otherwise trace the workspace. */
export const buildUnknownCommandMessage = (name: string): string =>
  `${name} is not a callidescope command, and the trace takes no positional arguments. Run one of depth, breadth, or limits, or drop the argument to trace the workspace.`;

/** Whether an error is a project's refused configuration, not a bug. */
export const isRefusedProjectConfiguration = (
  error: unknown,
): error is
  | ProjectConfigurationError
  | ProjectConfigurationFieldNotPermittedError =>
  error instanceof ProjectConfigurationError ||
  error instanceof ProjectConfigurationFieldNotPermittedError;

/** The headline a refused error is reported under, or nothing. */
export const readRefusalHeadline = (error: unknown): string | undefined => {
  if (error instanceof ProgramConfigurationError) {
    return REJECTED_PROJECT;
  }

  if (
    isRefusedProjectConfiguration(error) ||
    error instanceof ConfigurationFileNotFoundError ||
    error instanceof UnknownConfigurationFileTypeError
  ) {
    return REJECTED_PROJECT_CONFIGURATION;
  }

  return error instanceof InputError ||
    error instanceof ConfigurationPathRequiredError
    ? REJECTED_COMMAND_LINE
    : undefined;
};

/** The headline a rejection the run returned is reported under, by the kind of mistake. */
export const readRejectionHeadline = (rejection: RunRejection): string =>
  rejection.kind === "command-line"
    ? REJECTED_COMMAND_LINE
    : REJECTED_PROJECT_CONFIGURATION;
