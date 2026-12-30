import type { NestApplicationOptions } from "@nestjs/common";

// 🔐 Private Constants

// 🔑 Public Constants

/** Options passed when booting the cached plugin application context. */
export const PLUGIN_CONTEXT_OPTIONS: Readonly<NestApplicationOptions> = {
  abortOnError: false,
  logger: false,
};

/** Glob for `createNodes`. A `package.json` project may hold the configuration. */
export const PROJECT_CONFIGURATION_GLOB = "**/{project.json,package.json}";

/** Basename that gives a project targets of its own. */
export const PROJECT_CONFIGURATION_FILENAME = "project.json";

/** `globalThis` key for the NestJS context, shared across reloads. */
export const PLUGIN_CONTEXT_GLOBAL_KEY = "__codependixPluginContext";

/** Name this plugin is registered under in a workspace's `nx.json`. */
export const CODEPENDIX_NX_PLUGIN_NAME = "@codependix/nx";

/** Default inferred target names, prefixed to avoid a silent clash. */
export const DEFAULT_COMPARE_TARGET_NAME = "codependix-compare";

/** Name of the inferred measure target. */
export const DEFAULT_MEASURE_TARGET_NAME = "codependix-measure";

/** Raised when the registration still sets the renamed option, which would otherwise be ignored. */
export class OptionRenamedError extends Error {
  constructor() {
    super(
      `The "gateTargetName" option was renamed to "measureTargetName" in ${CODEPENDIX_NX_PLUGIN_NAME}.`,
    );
    this.name = "OptionRenamedError";
  }
}

/** Names the missing `configurationPath` in refusals; required, not defaulted. */
export const PLUGIN_OPTION_SURFACE =
  "`configurationPath` option on the @codependix/nx plugin's entry in nx.json";

/** Names the missing `projectConfigurationPath`; required, not defaulted. */
export const PROJECT_PATH_OPTION_SURFACE =
  "`projectConfigurationPath` option on the @codependix/nx plugin's entry in nx.json";

/** Names the missing `projectTsconfigPath`; required, not defaulted. */
export const PROJECT_TSCONFIG_OPTION_SURFACE =
  "`projectTsconfigPath` option on the @codependix/nx plugin's entry in nx.json";

/** Registration file for `configurationPath`; plugin options reach only `createNodes`. */
export const NX_CONFIGURATION_FILENAME = "nx.json";

/**
 * What the configuration refusal names when the executor's `configuration`
 * option is blank.
 */
export const EXECUTOR_OPTION_SURFACE = "`configuration` executor option";

/** The workspace root's project, whose closure is the whole workspace. */
export const WORKSPACE_PROJECT_ROOT = ".";

/** The package whose code decides every gate's verdict. */
export const CORE_PACKAGE_NAME = "@codependix/core";

/** The dependency specifier prefix marking a package of the same workspace. */
export const WORKSPACE_PROTOCOL = "workspace:";

/** Specifier prefixes of this workspace's packages, not registry packages. */
export const LOCAL_DEPENDENCY_PROTOCOLS = [
  "file:",
  "link:",
  "portal:",
  WORKSPACE_PROTOCOL,
] as const;

/** Workspace package files that change a verdict, tests excluded. */
export const TOOL_PACKAGE_GLOBS = [
  "package.json",
  "src/**/!(*.test.*|*.spec.*)",
] as const;

/** Root tsconfig for compiler options, plus its hashed `extends` chain. */
export const WORKSPACE_TSCONFIG_INPUT = "{workspaceRoot}/tsconfig.json";

/** File a package provides when `extends` names only the package. */
export const PACKAGE_TSCONFIG_FILENAME = "tsconfig.json";

/** Warning for a tsconfig base that names no package. */
export const SKIPPED_BASE_REASONS = {
  outside: "it lies outside the workspace",
  unresolved: "it resolves to no file",
} as const;
