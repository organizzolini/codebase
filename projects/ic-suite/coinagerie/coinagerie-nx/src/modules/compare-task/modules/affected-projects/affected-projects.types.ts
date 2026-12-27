// 🏷️ Types

/** What a workspace comparison covers. */
export interface AffectedProjects {
  /** The ref compared with, the default resolved. */
  base: string;
  /** Folders of the affected projects, sorted. */
  directories: string[];
  /** Folders a project's configuration was deleted from, sorted. */
  formerDirectories: string[];
}

/** Arguments for listing the projects a branch affects. */
export interface ListAffectedProjectsArguments {
  readonly base?: string | undefined;
  readonly head?: string | undefined;
  /** Where each project keeps its configuration, from its folder. */
  readonly projectConfigurationPath: string;
  /** The Nx target whose tasks count: the one every covered project has. */
  readonly target: string;
  readonly workspaceRoot: string;
}
