import type { NestApplicationOptions } from "@nestjs/common";

// 🔐 Private Constants

// 🔑 Public Constants

/** Options passed when booting the cached plugin application context. */
export const PLUGIN_CONTEXT_OPTIONS: Readonly<NestApplicationOptions> = {
  abortOnError: false,
  logger: false,
};

/** Glob `createNodes` matches, fixed before Nx reads options. Either file may declare a project. */
export const PROJECT_CONFIGURATION_GLOB = "**/{project.json,package.json}";

/**
 * Raised when the registration and the workspace configuration name different project configuration paths.
 */
export class ProjectConfigurationPathMismatchError extends Error {
  constructor(args: {
    configurationPath: string;
    declared: string | undefined;
    registered: string;
  }) {
    super(
      `The nx.json registration sets projectConfigurationPath to "${args.registered}", but ${args.configurationPath} sets ${args.declared === undefined ? "none" : `"${args.declared}"`}. Both must name the same path.`,
    );
    this.name = "ProjectConfigurationPathMismatchError";
  }
}

/**
 * Raised when the registration and the workspace configuration name different project tsconfig paths.
 */
export class ProjectTsconfigPathMismatchError extends Error {
  constructor(args: {
    configurationPath: string;
    declared: string | undefined;
    registered: string;
  }) {
    super(
      `The nx.json registration sets projectTsconfigPath to "${args.registered}", but ${args.configurationPath} sets ${args.declared === undefined ? "none" : `"${args.declared}"`}. Both must name the same path.`,
    );
    this.name = "ProjectTsconfigPathMismatchError";
  }
}

/** `globalThis` key for the plugin context; one per process. */
export const PLUGIN_CONTEXT_GLOBAL_KEY = "__callidescopePluginContext";

/** No code read by a check's run. Failing beats passing. */
export const EMPTY_TRACE_REPORT = [
  "## Traced nothing (0 callables)",
  "",
  "This check read no code, so it judged none. It fails rather than passing:",
  "a check that never looked cannot tell a clean project from an unread one.",
  "",
  "Check `exclude` and `excludeFrom` in the workspace callidescope",
  "configuration and in this project's own configuration for a pattern",
  "matching everything the project holds.",
].join("\n");

/** A check of an untraced project standing for the workspace. */
export const NOT_COVERED_REPORT =
  "Nothing to check: this project has no code of its own to trace. It holds no tsconfig at `projectTsconfigPath`, the workspace configuration excludes it, or it is a root above other projects with no callidescope configuration of its own.";

/** Printed when a workspace comparison has no project to cover. */
export const NO_AFFECTED_PROJECTS = "No affected projects to compare.\n";

/** A check's Nx selection matched no directory; nothing was traced. */
export const EMPTY_SCOPE_REPORT = [
  "## Traced nothing (no directories in scope)",
  "",
  "This check's Nx selection resolved to no directory, so nothing was traced",
  "and nothing was judged. It fails rather than passing: a check that never",
  "looked cannot tell a clean project from an unread one.",
  "",
  "Check the `projects` and `tags` this target was given, and whether the",
  "projects they name still hold a root of their own.",
].join("\n");
