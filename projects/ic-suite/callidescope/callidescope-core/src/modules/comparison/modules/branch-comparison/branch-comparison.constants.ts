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
