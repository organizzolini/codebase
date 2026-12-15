// 🔐 Private Constants

// 🔑 Public Constants

/** Output formats the configuration listing renders. */
export const CONFIGURATION_FORMATS = ["json", "markdown"] as const;

/** Format the configuration listing uses when the command line names none. */
export const DEFAULT_CONFIGURATION_FORMAT = "markdown";

/** The input a `--check limits` run measures: the source tree. */
export const SOURCE_INPUT = "codebase";

// 🚨 Errors

/** Raised when the configuration listing is asked for a format it does not render. */
export class UnsupportedConfigurationFormatError extends Error {
  constructor(format: string) {
    super(
      `--format does not accept "${format}". It takes one of ${CONFIGURATION_FORMATS.join(" and ")}.`,
    );
    this.name = "UnsupportedConfigurationFormatError";
  }
}
