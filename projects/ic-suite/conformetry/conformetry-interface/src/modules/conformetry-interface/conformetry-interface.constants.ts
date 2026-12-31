// 🔐 Private Constants

// 🔑 Public Constants

/** Weight of a finding that declares none, as `ConformetryDifference.weight` documents. */
export const DEFAULT_ERROR_WEIGHT = 1;

/** The highest possible score: every template requirement is honoured. */
export const PERFECT_SCORE = 1;

// 🚨 Errors

/**
 * Raised when a run names no configuration file.
 *
 * There is no default file and no filename search, since a guessed file would be silently wrong.
 */
export class ConfigurationPathRequiredError extends Error {
  constructor(surface: string) {
    super(
      `A conformetry configuration path is required, but ${surface} is missing or blank. No default file is assumed and none is searched for.`,
    );
    this.name = "ConfigurationPathRequiredError";
    this.surface = surface;
  }

  public readonly surface: string;
}

/**
 * Thrown when a command line cannot become a run.
 *
 * One class for every cause: each means nothing was generated, and the fix is
 * to retype the flags. Only the wording varies, via the factory below.
 */
export class InputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InputError";
  }
}

/** Raised when a configuration file cannot be read or is not one, naming it. */
export class InvalidConfigurationError extends Error {
  constructor(args: { cause: unknown; filePath: string; reason: string }) {
    super(`${args.filePath}: ${args.reason}`, { cause: args.cause });
    this.name = "InvalidConfigurationError";
  }
}

/** Raised when a generator names a template folder that does not exist. */
export class MissingTemplateError extends Error {
  constructor(args: { generatorName: string; templatePath: string }) {
    super(
      `Generator ${args.generatorName} names a template at ${args.templatePath}, which does not exist.`,
    );
    this.generatorName = args.generatorName;
    this.name = "MissingTemplateError";
    this.templatePath = args.templatePath;
  }

  public readonly generatorName: string;

  public readonly templatePath: string;
}

/** Raised when the configuration path points to an unsupported file type. */
export class UnknownConfigurationFileTypeError extends Error {
  constructor(filePath: string) {
    super(`Unsupported configuration file type: ${filePath}`);
    this.name = "UnknownConfigurationFileTypeError";
  }
}
