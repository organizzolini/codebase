// 🏷️ Types

/** Both sides of a branch, on disk while they are being read. */
export interface Branch {
  after: Snapshot;
  before: Snapshot;
  /** What differs between them; a submodule is listed here and in no snapshot. */
  files: ChangedFile[];
  /** Git's renames: the path each renamed file had, to the one it has. */
  renames: Map<string, string>;
  /** The repository itself. */
  root: string;
}

/** One file a branch changed. */
export interface ChangedFile {
  /** Its path now; undefined when deleted. */
  after: string | undefined;
  /** Its path before; undefined when created. */
  before: string | undefined;
  /** Lines added plus lines removed; 0 for a binary file. */
  edits: number;
}

/** What `open` reads. */
export interface CompareArguments {
  /** The ref the branch left, or origin's of that name; origin's default, else `main`, when undefined. */
  base?: string | undefined;
  /** The ref of the after side; the working tree when undefined. */
  head?: string | undefined;
  /** Names the temporary folder, so tools keep each other's. */
  prefix: string;
  /** Any folder of the repository. */
  workingDirectory: string;
}

/** One git command. */
export interface GitArguments {
  args: readonly string[];
  directory: string;
  /** The index to use in place of the repository's own. */
  index?: string;
}

/** What `prepare` reads. */
export interface PrepareArguments {
  branch: Branch;
  /** The nearest `node_modules` at or above it holds the packages. */
  workingDirectory: string;
}

/** The commits a comparison is between. */
export interface Revisions {
  /** The ref compared with, the default resolved. */
  baseName: string;
  headCommit: string;
  /** Where the head left the base. */
  mergeBase: string;
  /** The repository's root. */
  root: string;
}

/** One side of a branch, written out as plain files. */
export interface Snapshot {
  directory: string;
  /** Every file in the tree, symbolic links included, relative and sorted. */
  paths: string[];
}
