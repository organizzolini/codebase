// 🏷️ Types

/** What a workspace comparison covers. */
export interface AffectedProjects {
  /** The ref compared with, the default resolved. */
  base: string;
  /** Folders of the affected projects, sorted. */
  directories: string[];
  /** Folders a project file was deleted from, sorted; some may never have been a project. */
  formerDirectories: string[];
}

/** Arguments for listing the projects a branch affects. */
export interface ListAffectedProjectsArguments {
  readonly base?: string | undefined;
  readonly head?: string | undefined;
  /** The Nx target whose tasks count: the one every covered project has. */
  readonly target: string;
  readonly workspaceRoot: string;
}
