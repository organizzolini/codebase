// 🔐 Private Constants

// 🔑 Public Constants

/**
 * A side's heap. A whole workspace peaks near 5 GB, Node's default holds 2,
 * and the two sides of a 16 GB machine must both fit.
 */
export const SIDE_NODE_FLAGS: readonly string[] = ["--max-old-space-size=7168"];

/** Makes a snapshot its own repository, for matching ignore files. */
export const INDEX_COMMANDS: readonly (readonly string[])[] = [
  ["init", "--quiet"],
  // Records the paths alone, hashing nothing.
  ["add", "--all", "--force", "--intent-to-add"],
];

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

/** Raised when a project of a side could not be measured. */
export class UnmeasuredSideError extends Error {
  constructor(failures: readonly string[]) {
    super(failures.join("\n"));
    this.name = "UnmeasuredSideError";
  }
}
