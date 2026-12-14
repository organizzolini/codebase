import type {
  CodependixExportTarget,
  CodependixGraphType,
} from "./codependix-interface.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Graph levels codependix can build. */
export const CODEPENDIX_GRAPH_TYPES = [
  "fileImports",
  "nestjsModules",
  "nxProjects",
] as const satisfies readonly CodependixGraphType[];

/** Export targets a graph type may be configured with, per project. */
export const CODEPENDIX_EXPORT_TARGETS = [
  "both",
  "json",
  "markdown",
  "none",
] as const satisfies readonly CodependixExportTarget[];

/** `--check boundaries` fails the run on a rule-breaking edge. */
export const CHECK_BOUNDARIES = "boundaries";

/** `--check reports` fails the run on a stale export. */
export const CHECK_REPORTS = "reports";

/** Values `--check` accepts; `reports` matches the sibling tools' term. */
export const CHECK_NAMES = [CHECK_BOUNDARIES, CHECK_REPORTS];

// 🚨 Errors

/** Raised when an explicitly named configuration file does not exist. */
export class ConfigurationFileNotFoundError extends Error {
  constructor(filePath: string) {
    super(`Configuration file not found: ${filePath}`);
    this.name = "ConfigurationFileNotFoundError";
  }
}

/**
 * Raised when no main configuration path was given.
 *
 * Names the surface the path should have come through — the command-line
 * flag, the executor option, or the plugin option — so the message tells the
 * caller which setting to fix rather than only that one is missing.
 */
export class ConfigurationPathRequiredError extends Error {
  constructor(surface: string) {
    super(
      `A configuration path is required, but the ${surface} named none: give it the path of the codependix configuration file.`,
    );
    this.name = "ConfigurationPathRequiredError";
  }
}

/**
 * Thrown when a command line cannot be turned into a run. One class rather than one per cause:
 * every cause means nothing ran and the flags need retyping. Only the wording varies.
 */
export class InputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InputError";
  }
}

/**
 * Raised when no per-project configuration path was given.
 *
 * Names the setting that should have carried it, so the message says which
 * one to fix.
 */
export class ProjectConfigurationPathRequiredError extends Error {
  constructor(surface: string) {
    super(
      `A project configuration path is required, but the ${surface} named none: give it where each project's own codependix configuration file sits, relative to the project root.`,
    );
    this.name = "ProjectConfigurationPathRequiredError";
  }
}

/**
 * Raised when no per-project TypeScript configuration path was given.
 *
 * Names the setting that should have carried it, so the message says which
 * one to fix.
 */
export class ProjectTsconfigPathRequiredError extends Error {
  constructor(surface: string) {
    super(
      `A project TypeScript configuration path is required, but the ${surface} named none: give it where each project's tsconfig file sits, relative to the project root.`,
    );
    this.name = "ProjectTsconfigPathRequiredError";
  }
}

/** Raised when the configuration path points to an unsupported file type. */
export class UnknownConfigurationFileTypeError extends Error {
  constructor(filePath: string) {
    super(`Unsupported configuration file type: ${filePath}`);
    this.name = "UnknownConfigurationFileTypeError";
  }
}
