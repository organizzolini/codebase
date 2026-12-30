// 🔐 Private Constants

// 🔑 Public Constants

/** The file that makes a folder an Nx project on its own. */
export const PROJECT_JSON_FILENAME = "project.json";

/** The manifest that makes a package of the workspace a project. */
export const PACKAGE_JSON_FILENAME = "package.json";

/** The plugin of Nx that decides which packages are projects. */
export const PACKAGE_JSON_PLUGIN = "nx/src/plugins/package-json";

/** The part of Nx that lists a workspace's files, except ignored ones. */
export const WORKSPACE_CONTEXT = "nx/src/utils/workspace-context";

/** Every file that can declare a project. */
export const PROJECT_MANIFEST_GLOB = `**/{${PROJECT_JSON_FILENAME},${PACKAGE_JSON_FILENAME}}`;

/** The manifest naming the installed version of Nx. */
export const NX_MANIFEST = "nx/package.json";

// 🚨 Errors

/** Raised when a plugin's `configurationPath` option names no file. */
export class ConfigurationFileMissingError extends Error {
  constructor(configurationPath: string) {
    super(
      `The plugin option configurationPath names "${configurationPath}", which is not a file of the workspace.`,
    );
    this.name = "ConfigurationFileMissingError";
  }
}

/** Raised when the installed Nx lacks functions this module calls. */
export class NxFunctionsMissingError extends Error {
  constructor(args: {
    cause?: unknown;
    functionNames: readonly string[];
    module: string;
    version: string;
  }) {
    super(
      `This plugin needs ${args.functionNames.join(" and ")} from ${args.module} to tell which folders are projects, and the installed Nx ${args.version} does not provide them. Install a version of Nx that this plugin supports.`,
      { cause: args.cause },
    );
    this.name = "NxFunctionsMissingError";
  }
}
