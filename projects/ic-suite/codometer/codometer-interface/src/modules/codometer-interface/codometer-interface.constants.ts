// 🚨 Errors

/** Raised when an explicitly named configuration file does not exist. */
export class ConfigurationFileNotFoundError extends Error {
  constructor(filePath: string) {
    super(`Configuration file not found: ${filePath}`);
    this.name = "ConfigurationFileNotFoundError";
  }
}

/**
 * Raised when a configuration does not satisfy the schema.
 *
 * Written out rather than letting a `ZodError` reach a caller, whose own
 * message is the JSON dump of its issue list — a wall of `invalid_value`
 * objects where a sentence saying what to write would do.
 */
export class InvalidConfigurationError extends Error {
  constructor(
    /** What is wrong, without the file's name. */
    readonly issues: string,
    file?: { cause: unknown; path: string },
  ) {
    const named = file === undefined ? "" : ` "${file.path}"`;

    super(
      `Cannot read the codometer configuration${named}.\n${issues}`,
      file && { cause: file.cause },
    );
    this.name = "InvalidConfigurationError";
  }
}

/**
 * Raised when a limit's value cannot be read as a number of anything.
 *
 * Loud rather than lenient: zero gates every metric at nothing, and ignoring it gates nothing at all.
 */
export class InvalidLimitValueError extends Error {
  constructor(metric: string, value: string) {
    super(
      `Cannot read the limit on "${metric}" from "${value}". Write a number, or a string carrying a decimal unit — "8 KB" is 8000 bytes and "1 MB" is 1000000. The trailing "b" is required, so "8 K" is not a size.`,
    );
    this.name = "InvalidLimitValueError";
  }
}
import type {
  CodometerCommentLanguage,
  CodometerSeverity,
  CodometerStatisticGroup,
  CodometerSymbolKind,
  CodometerSymbolModifier,
} from "./codometer-interface.types";

/** Raised when the configuration path points to an unsupported file type. */
export class UnknownConfigurationFileTypeError extends Error {
  constructor(filePath: string) {
    super(`Unsupported configuration file type: ${filePath}`);
    this.name = "UnknownConfigurationFileTypeError";
  }
}

// 🔐 Private Constants

// 🔑 Public Constants

/** Badge groups a counter renders into; misspellings fail the configuration. */
export const CODOMETER_STATISTIC_GROUPS = [
  "conventions",
  "css",
  "hcl",
  "json",
  "jupyter",
  "markdown",
  "python",
  "repository",
  "shell",
  "sql",
  "toml",
  "typescript",
  "yaml",
] as const satisfies readonly CodometerStatisticGroup[];

/** Languages a `comment` selector may narrow itself to. */
export const CODOMETER_COMMENT_LANGUAGES = [
  "css",
  "hcl",
  "python",
  "shell",
  "sql",
  "toml",
  "typescript",
  "yaml",
] as const satisfies readonly CodometerCommentLanguage[];

/** Run parts a report failure names; writers and readers share it. */
export const REPORT_FAILURE_KINDS = ["input", "limit"] as const;

/** Severities a limit may declare for the breach it would report. */
export const CODOMETER_SEVERITIES = [
  "fail",
  "warn",
] as const satisfies readonly CodometerSeverity[];

/** Declaration kinds a symbol counter, or a `comment` selector, may ask for. */
export const CODOMETER_SYMBOL_KINDS = [
  "class",
  "enum",
  "file",
  "function",
  "getter",
  "interface",
  "method",
  "property",
  "setter",
  "signature",
  "type",
  "variable",
] as const satisfies readonly CodometerSymbolKind[];

/** Modifiers a symbol counter may require of a declaration. */
export const CODOMETER_SYMBOL_MODIFIERS = [
  "abstract",
  "async",
  "export",
  "override",
  "private",
  "protected",
  "public",
  "readonly",
  "static",
] as const satisfies readonly CodometerSymbolModifier[];

/**
 * Raised when a run names no configuration path.
 *
 * Codometer never searches for a configuration or assumes one, so the path is
 * always the caller's to supply; the message names the surface that failed to
 * supply it, such as the `--config` flag.
 */
export class ConfigurationPathRequiredError extends Error {
  constructor(surface: string) {
    super(
      `${surface} is required: codometer never searches for or assumes a configuration file. Pass the path to a codometer configuration file, such as codometer.config.ts.`,
    );
    this.name = "ConfigurationPathRequiredError";
  }
}
