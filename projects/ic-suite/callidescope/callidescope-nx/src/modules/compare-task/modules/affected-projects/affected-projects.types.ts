// 🏷️ Types

/** What a workspace comparison covers. */
export interface AffectedProjects {
  /** The ref compared with, the default resolved. */
  base: string;
  /** Project directories, sorted: those affected, and those deleted. */
  directories: string[];
  /** The workspace root, when a side of the branch may trace it. */
  optionalDirectories: string[];
}

/** Arguments for listing the projects a branch affects. */
export interface ListAffectedProjectsArguments {
  readonly base?: string | undefined;
  /** The workspace configuration file, as this plugin's registration names it. */
  readonly configurationPath: string;
  readonly head?: string | undefined;
  /** The Nx target whose tasks count: the one every covered project has. */
  readonly target: string;
  readonly workspaceRoot: string;
}
