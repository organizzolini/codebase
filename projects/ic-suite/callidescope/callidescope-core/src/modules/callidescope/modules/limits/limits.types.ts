// 🏷️ Types

/** Which of the gated limits a row resolves. */
export type LimitName =
  | "maximumCallableBreadth"
  | "maximumCallableDepth"
  | "maximumComponentBreadth"
  | "maximumComponentDepth"
  | "maximumDomBreadth"
  | "maximumDomDepth";

/** Arguments for listing every project's limits. */
export interface ListLimitsArguments {
  /** Path to the workspace configuration file. */
  readonly config: string;
  /** Directory the run reads from, which every row's file path is relative to. */
  readonly workspaceRoot: string;
}

/** One project's resolved limit, and the file it came from. */
export interface ProjectLimitRow {
  readonly limit: LimitName;
  /** Workspace-relative file the number is written in. Absent only on the workspace row when no file wrote it. */
  readonly path: string | undefined;
  /** Workspace-relative project root, absent on the workspace's own row. */
  readonly project: string | undefined;
  /** Absent when the project declared no limit of this name. */
  readonly value: number | undefined;
}
