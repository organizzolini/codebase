import { existsSync, realpathSync } from "node:fs";
import path from "node:path";

// 🔐 Private Constants

/** A path with its symlinks followed, as far as it exists. */
const followLinks = (folder: string): string => {
  let existing = folder;

  // A folder one side deleted is not on disk to resolve.
  while (!existsSync(existing)) existing = path.dirname(existing);

  return path.join(realpathSync(existing), path.relative(existing, folder));
};

// 🔑 Public Constants

/** A named folder as told from the root, `.` for itself. */
export const nameFolder = (root: string, directory: string): string =>
  path
    .relative(root, followLinks(path.resolve(root, directory)))
    .replaceAll("\\", "/") || ".";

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

/** Neither side holds a project with the configuration path. */
export class NoComparedProjectError extends Error {
  constructor(projectConfigurationPath: string) {
    super(`❌ neither side holds a project with ${projectConfigurationPath}`);
    this.name = "NoComparedProjectError";
  }
}

/** A side that could not be measured. */
export class UnmeasuredSideError extends Error {
  constructor(failures: readonly string[]) {
    super(failures.join("\n"));
    this.name = "UnmeasuredSideError";
  }
}
