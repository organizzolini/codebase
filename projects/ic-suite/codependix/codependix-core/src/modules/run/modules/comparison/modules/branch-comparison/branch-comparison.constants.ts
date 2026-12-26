// 🔐 Private Constants

// 🔑 Public Constants

/** Prefixes temporary folders, so later runs sweep a killed run's. */
export const SIDE_PREFIX = "codependix-compare-";

/** The script each side's process runs. */
export const SIDE_SCRIPT = "@codependix/core/side";

/** Neither side holds a project at a named directory. */
export class MissingComparedProjectError extends Error {
  // 🏗 Dependency Injection

  constructor(directories: readonly string[]) {
    super(`❌ neither side holds a project at ${directories.join(", ")}`);
    this.name = "MissingComparedProjectError";
  }
}

/** A side that could not be measured. */
export class UnmeasuredSideError extends Error {
  // 🏗 Dependency Injection

  constructor(failures: readonly string[]) {
    super(failures.join("\n"));
    this.name = "UnmeasuredSideError";
  }
}
