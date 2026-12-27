// 🔐 Private Constants

// 🔑 Public Constants

/** Stands in for a leading dot, which no glob of Node's matches by a star. */
export const DOT_STAND_IN = "\u0001";

/** Matches the dot a name starts with, in a path or in a glob and its groups. */
export const LEADING_DOT_PATTERN = /(?<=^|[/{,(|])\./gu;

/** Folders no scan enters: git's own, and installed packages. */
export const SKIPPED_FOLDER_NAMES: ReadonlySet<string> = new Set([
  ".git",
  "node_modules",
]);

/** The manifest whose `exports` root a project's call stacks. */
export const PACKAGE_MANIFEST_NAME = "package.json";

/** How a report names the project at the workspace root. */
export const ROOT_PROJECT_NAME = ".";

/** Matches a test file, whatever tier it declares. */
export const TEST_FILE_PATTERN =
  /\.(?:end-to-end|integration|unit)?\.?(?:spec|test)\.[cm]?[jt]sx?$/;
