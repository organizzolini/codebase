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
  /** The ref the branch left: `main`, else `origin/main`, when undefined. */
  base?: string | undefined;
  /** The ref of the after side; the working tree when undefined. */
  head?: string | undefined;
  /** Names the temporary folder, so tools keep each other's. */
  prefix: string;
  /** Any folder of the repository. */
  workingDirectory: string;
}

/** What `listDeletions` found. */
export interface Deletions {
  /** The ref compared with, the default resolved. */
  base: string;
  /** Paths relative to the working folder, limited to it. */
  deleted: string[];
  /** Whether the head is the commit the working tree is on. */
  isHeadCheckedOut: boolean;
}

/** One git command. */
export interface GitArguments {
  args: string[];
  directory: string;
  /** The index to use in place of the repository's own. */
  index?: string;
}

/** One side of a branch, written out as plain files. */
export interface Snapshot {
  directory: string;
  /** Every file in the tree, symbolic links included, relative and sorted. */
  paths: string[];
}
