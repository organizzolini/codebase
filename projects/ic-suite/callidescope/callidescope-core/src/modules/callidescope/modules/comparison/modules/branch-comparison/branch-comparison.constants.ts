import type { Side } from "@codebase/processes";

// 🔐 Private Constants

// 🔑 Public Constants

/** Makes a snapshot a repository of its own, which ignore files are matched through. */
export const INDEX_COMMANDS: readonly (readonly string[])[] = [
  ["init", "--quiet"],
  // Records the paths alone, hashing nothing.
  ["add", "--all", "--force", "--intent-to-add"],
];

/** A side, in words. */
export const SIDE_NAMES = {
  after: "the side after",
  before: "the side before the branch",
} as const satisfies Record<Side, string>;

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
