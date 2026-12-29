// 🏷️ Types

import type { DescribeOutputArguments, TaskOutput } from "@codebase/processes";

/** Arguments for listing what each project's measurements read and write. */
export interface ListMeasurementFilesArguments {
  readonly projectConfigurationPath: string;
  /** From the workspace root. */
  readonly projectRoots: readonly string[];
  readonly workspaceRoot: string;
}

/** The files one project's measurements read and write. */
export interface MeasurementFiles {
  /** Whether Nx may restore a build measurement: it sees all that matters. */
  readonly isRestorable: boolean;
  /** Whether Nx sees every source, so no change to one goes unnoticed. */
  readonly isTracked: boolean;
  /** Undefined where the project configures no such file. */
  readonly json: undefined | WrittenFile;
  readonly markdown: undefined | WrittenFile;
  readonly projectRoot: string;
  /** The configuration and what it imports, from the workspace root. */
  readonly sources: readonly string[];
  /** Globs of what is weighed beside the source, from the workspace root. */
  readonly weighed: readonly string[];
}

/** Where a project is. */
export type ProjectPlace = Pick<
  DescribeOutputArguments,
  "projectRoot" | "workspaceRoot"
>;

/** One configured file; its output is undefined where Nx cannot restore it. */
export interface WrittenFile {
  readonly output: TaskOutput | undefined;
}
