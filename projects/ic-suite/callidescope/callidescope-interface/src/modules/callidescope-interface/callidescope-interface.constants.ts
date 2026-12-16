// 🔐 Private Constants

// 🔑 Public Constants

/** Every format a run prints, in prompt order. */
export const CALLIDESCOPE_OUTPUT_FORMATS = [
  "markdown",
  "mermaid",
  "json",
] as const;

/** How a `--check` value is written: one comma-separated set, no spaces needed. */
export const CHECK_SEPARATOR = ",";

/** What `--check breadth` fails on: too many direct callees. */
export const CHECK_BREADTH = "breadth";

/** What `--check depth` fails on: a stack too deep. */
export const CHECK_DEPTH = "depth";

/** What `--check component-depth` fails on: a rendered component tree too deep. */
export const CHECK_COMPONENT_DEPTH = "component-depth";

/** What `--check component-breadth` fails on: too many rendered components. */
export const CHECK_COMPONENT_BREADTH = "component-breadth";

/** What `--check dom-depth` fails on: a rendered DOM tree too deep. */
export const CHECK_DOM_DEPTH = "dom-depth";

/** What `--check dom-breadth` fails on: too many rendered DOM siblings. */
export const CHECK_DOM_BREADTH = "dom-breadth";

/** What `--check reports` fails on: a stale report. */
export const CHECK_REPORTS = "reports";

/** Everything `--check` accepts, in error order; one list cannot drift. */
export const CHECK_NAMES = [
  CHECK_BREADTH,
  CHECK_DEPTH,
  CHECK_COMPONENT_DEPTH,
  CHECK_COMPONENT_BREADTH,
  CHECK_DOM_DEPTH,
  CHECK_DOM_BREADTH,
  CHECK_REPORTS,
];

/** Opening anchor of the generated markdown block. */
export const DEFAULT_MARKDOWN_START_MARKER = "<!-- callidescope:start -->";

/** Closing anchor of the generated markdown block. */
export const DEFAULT_MARKDOWN_END_MARKER = "<!-- callidescope:end -->";

/** Heading the section embedded in a project README is written under. */
export const DEFAULT_PROJECT_README_HEADING = "## 🔬 Callidescope";

/** Decorators whose methods a framework invokes, making them stack roots. */
export const DEFAULT_ENTRY_POINT_DECORATORS = [
  "Command",
  "Cron",
  "Delete",
  "Get",
  "Mutation",
  "OnEvent",
  "Option",
  "Patch",
  "Post",
  "Put",
  "Query",
  "ResolveField",
  "SubscribeMessage",
] as const;

// 🚨 Errors

/** Raised when an explicitly named configuration file does not exist. */
export class ConfigurationFileNotFoundError extends Error {
  constructor(filePath: string) {
    super(`Configuration file not found: ${filePath}`);
    this.name = "ConfigurationFileNotFoundError";
  }
}

/**
 * Raised when a run names no callidescope configuration file.
 *
 * No default location is searched, so the path must come from the caller. The message names the flag, executor option, or plugin option that should have carried it.
 */
export class ConfigurationPathRequiredError extends Error {
  constructor(surface: string) {
    super(
      `${surface} is required and names the callidescope configuration file. Nothing is searched for, so a missing or blank value is refused.`,
    );
    this.name = "ConfigurationPathRequiredError";
  }
}

/**
 * Thrown when a command line cannot be turned into a run. One class covers every cause,
 * since each means: retype the flags.
 */
export class InputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InputError";
  }
}

/**
 * Raised when a project's own configuration file cannot be read or parsed.
 *
 * Names the project, not only the path, since a run resolves a file per project. The original failure is kept as `cause`.
 */
export class ProjectConfigurationError extends Error {
  constructor(args: {
    cause: unknown;
    configurationPath: string;
    project: string;
  }) {
    const reason =
      args.cause instanceof Error ? args.cause.message : "It could not be read";

    super(
      `Failed to read the callidescope configuration for ${args.project} at ${args.configurationPath}: ${reason}`,
      { cause: args.cause },
    );
    this.name = "ProjectConfigurationError";
  }
}

/**
 * Raised when a project's own configuration sets a field only the workspace
 * configuration may set.
 *
 * Names the project, the offending field, and the four fields a project
 * configuration may set, so the message is actionable without opening a
 * README.
 */
export class ProjectConfigurationFieldNotPermittedError extends Error {
  constructor(args: {
    field: string;
    permittedFields: string;
    project: string;
  }) {
    super(
      `${args.project} sets ${args.field}, which only the workspace configuration may set. A project configuration may set ${args.permittedFields}.`,
    );
    this.name = "ProjectConfigurationFieldNotPermittedError";
  }
}

/**
 * Raised when a traced project's configuration leaves a field out.
 *
 * Names the field as a reader types it to fix the file, such as `write.mermaid`. The fix is usually the spread that supplies every field a project has no opinion about.
 */
export class ProjectConfigurationIncompleteError extends Error {
  constructor(args: { field: string; project: string }) {
    super(
      `${args.project} leaves ${args.field} out of its callidescope configuration, which must be complete. Spread the workspace's projectDefaults and override what this project means to.`,
    );
    this.name = "ProjectConfigurationIncompleteError";
  }
}

/**
 * Raised when a traced project holds no file at the configured path.
 *
 * Names the project and the exact path looked at, since nothing searches for another.
 */
export class ProjectConfigurationMissingError extends Error {
  constructor(args: { filePath: string; project: string }) {
    super(
      `${args.project} is traced but has no callidescope configuration at ${args.filePath}. Every traced project declares its own there, spreading the workspace's projectDefaults and overriding what it means to.`,
    );
    this.name = "ProjectConfigurationMissingError";
  }
}

/**
 * Raised when the workspace configuration does not say where projects keep theirs.
 *
 * Callidescope never searches for or assumes a project's file name.
 */
export class ProjectConfigurationPathMissingError extends Error {
  constructor(workspaceConfigurationPath: string) {
    super(
      `${workspaceConfigurationPath} sets no projectConfigurationPath: callidescope never searches for or assumes a project's configuration file. Set it to the path of each project's own file, relative to the project root, such as callidescope.config.ts.`,
    );
    this.name = "ProjectConfigurationPathMissingError";
  }
}

/**
 * Raised when a plugin registration does not say where projects keep their configuration.
 *
 * Callidescope never assumes a project's file name, so the path, relative to each project root, must come from the caller.
 */
export class ProjectConfigurationPathRequiredError extends Error {
  constructor(surface: string) {
    super(
      `${surface} is required and names where each project keeps its own callidescope configuration, relative to the project root. Nothing is searched for, so a missing or blank value is refused.`,
    );
    this.name = "ProjectConfigurationPathRequiredError";
  }
}

/**
 * Raised when a plugin registration or workspace configuration does not say where projects keep their TypeScript configuration.
 *
 * Callidescope never assumes a tsconfig's name or location, so the path, relative to each project root, must come from the caller.
 */
export class ProjectTsconfigPathRequiredError extends Error {
  constructor(surface: string) {
    super(
      `${surface} is required and names where each project keeps its TypeScript configuration, relative to the project root. Nothing is searched for, so a missing or blank value is refused.`,
    );
    this.name = "ProjectTsconfigPathRequiredError";
  }
}

/** Raised when a configuration file has an extension nothing can read. */
export class UnknownConfigurationFileTypeError extends Error {
  constructor(filePath: string) {
    super(`Unknown configuration file type: ${filePath}`);
    this.name = "UnknownConfigurationFileTypeError";
  }
}

/** Spaces used to indent the JSON report. */
export const DEFAULT_JSON_INDENTATION = 2;
