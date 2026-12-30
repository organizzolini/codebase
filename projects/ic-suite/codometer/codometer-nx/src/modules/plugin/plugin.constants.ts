import type { NestApplicationOptions } from "@nestjs/common";

// 🔐 Private Constants

// 🔑 Public Constants

/** Options passed when booting the cached plugin application context. */
export const PLUGIN_CONTEXT_OPTIONS: Readonly<NestApplicationOptions> = {
  abortOnError: false,
  logger: false,
};

/** Every manifest that can make a folder a project. */
export const PROJECT_MANIFEST_GLOB = "**/{project.json,package.json}";

/** The file that makes a folder an Nx project on its own. */
export const PROJECT_JSON_FILENAME = "project.json";

/** Manifest that marks a project; fixtures must not invent one. */
export const PACKAGE_JSON_FILENAME = "package.json";

/** The inputs a source-only measure run judges: every file of the project. */
export const MEASURE_INPUT = "default";

/** Where a build measure run leaves the pull request's report. */
export const MEASURE_BUILD_REPORT_PATH = "codometer-report.json";

/** Where a build measure run writes the badge block, when asked to. */
export const MEASURE_BUILD_MARKDOWN_PATH = "documentation/codometer.md";

/** The target whose compiled output a build measure run reads. */
export const BUILD_TARGET_NAME = "build";

/** Global cache key; a module cache splits on plugin reloads. */
export const PLUGIN_CONTEXT_GLOBAL_KEY = "__codometerPluginContext";

/** Raised when `configurationPath` names no file, which would silently drop a target. */
export class ConfigurationFileMissingError extends Error {
  constructor(configurationPath: string) {
    super(
      `The @codometer/nx plugin option configurationPath names "${configurationPath}", which is not a file of the workspace.`,
    );
    this.name = "ConfigurationFileMissingError";
  }
}
