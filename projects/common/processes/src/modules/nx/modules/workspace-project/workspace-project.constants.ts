// 🔐 Private Constants

// 🔑 Public Constants

/** The file that makes a folder an Nx project on its own. */
export const PROJECT_JSON_FILENAME = "project.json";

/** The manifest that makes a package of the workspace a project. */
export const PACKAGE_JSON_FILENAME = "package.json";

/** The plugin of Nx that decides which packages are projects. */
export const PACKAGE_JSON_PLUGIN = "nx/src/plugins/package-json";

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
