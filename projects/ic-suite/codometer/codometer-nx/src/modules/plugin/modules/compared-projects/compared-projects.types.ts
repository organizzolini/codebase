// 🏷️ Types

/** Arguments for finding the projects a change report knows. */
export interface FindComparedArguments {
  /** The configuration declaring `changes`, from the workspace root. */
  readonly configurationPath: string;
  /** Each project's own, from its root. One without it has no targets. */
  readonly projectConfigurationPath: string;
  /** Every project, from the workspace root. */
  readonly projectRoots: readonly string[];
  /** The project that compares the whole repository, if one holds `configurationPath`. */
  readonly workspaceProject: string | undefined;
  readonly workspaceRoot: string;
}
