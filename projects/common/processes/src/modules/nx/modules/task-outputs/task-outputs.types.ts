// 🏷️ Types

/** Arguments for telling Nx of a file a task writes. */
export interface DescribeOutputArguments {
  /** Absolute. */
  readonly file: string;
  /** From the workspace root, `.` for its own project. */
  readonly projectRoot: string;
  /** Absolute. */
  readonly workspaceRoot: string;
}

/** Which files git or Nx ignores. */
export interface IgnoredFiles {
  readonly files: ReadonlySet<string>;
  /** Why git could not say, in which case every file is listed. */
  readonly problem: string | undefined;
}

/** A file a task writes. */
export interface TaskOutput {
  /** As an Nx output, from its project or else the workspace. */
  readonly output: string;
  /** From the workspace root. */
  readonly path: string;
}
