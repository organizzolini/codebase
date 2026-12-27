// 🏷️ Types

/** Arguments for building the set of paths a run will not trace. */
export interface BuildExclusionsArguments {
  readonly exclude: readonly string[];
  readonly excludeFrom: readonly string[];
  readonly workspaceRoot: string;
}

/** Arguments for layering each project's own exclusions over a run's. */
export interface BuildProjectFileFilterArguments {
  /** Each project's own exclusion globs, keyed by project name. A project with none is absent, not empty. */
  readonly excludeByProject: ReadonlyMap<string, readonly string[]>;
  /** The run's own filter, which every project's globs are layered over. */
  readonly fileFilter: FileFilter;
  /** Every project the run reached, so a file is judged by its owning project, not the root that contains it. */
  readonly projects: readonly WorkspaceProject[];
}

/** Arguments for discovering the projects a run will trace. */
export interface DiscoverProjectsArguments {
  /**
   * Project directories to trace, workspace-relative or absolute. Every
   * directory under the workspace root holding a file at `projectTsconfigPath`
   * when empty.
   */
  readonly directories: readonly string[];
  /** Judges each project by its tsconfig, so an excluded one is never read, not even to be refused. */
  readonly fileFilter?: FileFilter | undefined;
  /** Where each project keeps its tsconfig, relative to the project root. Required; nothing is searched for. */
  readonly projectTsconfigPath: string;
  /** Whether a scan stays out of folders whose name starts with a dot. Defaults to true. */
  readonly skipsHiddenFolders?: boolean | undefined;
  readonly workspaceRoot: string;
}

/** Decides whether a file is traced. */
export interface FileFilter {
  /** True when the file should be left out of the graph. */
  readonly isExcluded: (workspaceRelativePath: string) => boolean;
}

/** Workspace-relative paths a project's program pulled in. */
export type ResolveProjectFilesFunction = (
  project: WorkspaceProject,
) => readonly string[];

/** Arguments for walking the projects a set of starting roots' imports reach. */
export interface WalkImportedProjectClosureArguments {
  /** Reports the workspace-relative paths one project's program pulled in. */
  readonly resolveProjectFiles: ResolveProjectFilesFunction;
  /** Project roots the traversal begins from. Always present in the result. */
  readonly startingProjects: readonly WorkspaceProject[];
  /** Every workspace project, so a pulled-in file can resolve to a project not yet visited. */
  readonly workspaceProjects: readonly WorkspaceProject[];
}

/** One project discovered from a directory holding a tsconfig at `projectTsconfigPath`. */
export interface WorkspaceProject {
  /** Absolute path to the project's tsconfig. */
  readonly configurationPath: string;
  /** Left untraced, and listed so its files fall to no project around it. */
  readonly isExcluded: boolean;
  /** Same as `root`, and `.` for the workspace root, which has no other name. */
  readonly name: string;
  /** Workspace-relative project root, POSIX separators. */
  readonly root: string;
}
