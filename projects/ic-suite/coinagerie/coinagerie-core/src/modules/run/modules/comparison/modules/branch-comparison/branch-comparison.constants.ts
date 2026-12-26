// 🔐 Private Constants

// 🔑 Public Constants

/** Prefixes temporary folders, so later runs sweep a killed run's. */
export const SIDE_PREFIX = "coinagerie-compare-";

/** The script each side's process runs. */
export const SIDE_SCRIPT = "@coinagerie/core/side";

// 🚨 Errors

/** Neither side holds a project a folder names. */
export class MissingComparedProjectError extends Error {
  constructor(directories: readonly string[]) {
    super(`❌ neither side holds a project at ${directories.join(", ")}`);
    this.name = "MissingComparedProjectError";
  }
}

/** A side that could not be measured. */
export class UnmeasuredSideError extends Error {
  constructor(failures: readonly string[]) {
    super(failures.join("\n"));
    this.name = "UnmeasuredSideError";
  }
}
