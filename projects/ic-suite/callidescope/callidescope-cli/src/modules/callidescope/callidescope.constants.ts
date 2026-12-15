import { ProgramConfigurationError } from "@callidescope/core";
import { InputError } from "@callidescope/input";
import {
  ConfigurationPathRequiredError,
  ProjectConfigurationError,
  ProjectConfigurationFieldNotPermittedError,
} from "@callidescope/interface";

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
    error instanceof UnresolvedEntryPointAddressError
  ) {
    return REJECTED_PROJECT_CONFIGURATION;
  }

  return error instanceof InputError ||
    error instanceof ConfigurationPathRequiredError
    ? REJECTED_COMMAND_LINE
    : undefined;
};

// 🚨 Errors

/**
 * Raised when a declared `entryPoints.addresses` entry names no callable, or more than one.
 *
 * Fatal to the whole run: a root dropped without a word would silently lower a measured depth.
 *
 * Takes finished sentences rather than addresses; `CallidescopeCommand` writes them.
 */
export class UnresolvedEntryPointAddressError extends Error {
  constructor(descriptions: readonly string[]) {
    super(UnresolvedEntryPointAddressError.joinDescriptions(descriptions));
    this.name = "UnresolvedEntryPointAddressError";
  }

  /**
   * Joins one sentence per unresolved address into one refusal, numbered so each
   * problem is distinct. A lone problem stays unnumbered.
   */
  private static joinDescriptions(descriptions: readonly string[]): string {
    const [only] = descriptions;

    if (only !== undefined && descriptions.length === 1) {
      return only;
    }

    const numbered = descriptions
      .map((description, index) => `(${String(index + 1)}) ${description}`)
      .join(" ");

    return `${String(descriptions.length)} declared entry points did not resolve. ${numbered}`;
  }
}
