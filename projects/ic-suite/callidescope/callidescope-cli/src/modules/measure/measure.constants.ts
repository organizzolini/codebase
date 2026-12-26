import { ProgramConfigurationError } from "@callidescope/core";
import {
  ConfigurationPathRequiredError,
  InputError,
  ProjectConfigurationError,
  ProjectConfigurationFieldNotPermittedError,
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

/** Refuses a bare argument, which would otherwise be silently ignored. */
export const buildArgumentMessage = (argument: string): string =>
  `measure takes no arguments, so ${argument} is refused. Name projects with --directories.`;

/** Refuses `--directories` given an empty value. */
export const NO_DIRECTORIES = "--directories names no directory.";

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

  if (isRefusedProjectConfiguration(error)) {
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
