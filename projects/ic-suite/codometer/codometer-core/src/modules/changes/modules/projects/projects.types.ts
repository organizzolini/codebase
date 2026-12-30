import type { Branch } from "@codebase/processes";

// 🏷️ Types

/** A changed file's paths: none before when created, none after when deleted. */
export interface FilePaths {
  after?: string | undefined;
  before?: string | undefined;
}

/** What `buildHoldsFile` and `findFolderNow` read. */
export interface HoldsFileArguments {
  branch: Branch;
  marker: string;
  /** The project's folder, relative to the tree. */
  root: string;
}

/** What `list` reads beside the tree. */
export interface ListProjectsArguments {
  marker: string;
  /** What `nameRoot` says, since a snapshot's folder names nothing. */
  rootName: string;
}

/** What `pairAll` and `findTouched` read. */
export interface PairAllArguments {
  branch: Branch;
  marker: string;
  /** What `nameRoot` says. */
  rootName: string;
}

/** What `pair` reads. */
export interface PairArguments {
  branch: Branch;
  marker: string;
  sides: { after: Project[]; before: Project[] };
}

/** A folder of the tree that holds a project. */
export interface Project {
  name: string;
  /** Relative to the tree; `.` for the tree itself. */
  root: string;
}

/** A project of the after side, and where it was before. */
export interface ProjectPair {
  after: Project;
  /** Undefined for a new project. */
  before: string | undefined;
}
