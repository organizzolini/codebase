// 🔐 Private Constants

// 🔑 Public Constants

/** Names the temporary folders that hold both sides and their files. */
export const SIDE_PREFIX = "callidescope-compare-";

/** The side script, by the name this package exports. */
export const SIDE_SCRIPT = "@callidescope/core/side";

// 🚨 Errors

/** Raised when a directory asked for holds a project on neither side. */
export class MissingComparedProjectError extends Error {
  constructor(directories: readonly string[]) {
    super(`❌ neither side holds a project at ${directories.join(", ")}`);
    this.name = "MissingComparedProjectError";
  }
}

/** Raised when neither side traces a project, which would read as no change. */
export class NothingComparedError extends Error {
  constructor() {
    super(
      "❌ neither side holds a project to compare, so nothing was measured. A project is a folder with a file at projectTsconfigPath that no exclusion names.",
    );
    this.name = "NothingComparedError";
  }
}
