// 🔐 Private Constants

// 🔑 Public Constants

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

/** Raised when no project a plugin gives targets to holds that file. */
export class ConfigurationProjectMissingError extends Error {
  constructor(configurationPath: string) {
    super(
      `The plugin option configurationPath names "${configurationPath}", which no project this plugin gives targets to holds. Move it into one, or make the folder holding it one.`,
    );
    this.name = "ConfigurationProjectMissingError";
  }
}
