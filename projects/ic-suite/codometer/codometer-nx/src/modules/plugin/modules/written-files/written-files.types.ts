// 🏷️ Types

import type { TaskOutput } from "@codebase/processes";

/** Arguments for listing what each project's measurement writes. */
export interface ListWrittenFilesArguments {
  readonly projectConfigurationPath: string;
  /** From the workspace root. */
  readonly projectRoots: readonly string[];
  readonly workspaceRoot: string;
}

/** One configured file; its output is undefined where Nx cannot restore it. */
export interface WrittenFile {
  readonly output: TaskOutput | undefined;
}

/** The files one project's build measurement writes. */
export interface WrittenFiles {
  /** Whether Nx can restore each one without undoing an edit it never saw. */
  readonly isRestorable: boolean;
  /** Undefined where the project configures no such file. */
  readonly json: undefined | WrittenFile;
  readonly markdown: undefined | WrittenFile;
  readonly projectRoot: string;
}
