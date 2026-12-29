// 🏷️ Types

import type { ResolvedCodometerInput } from "@codometer/input";

/** Arguments for checking that what a task weighs was built for it. */
export interface CheckBuiltArguments {
  /** Absolute. */
  readonly configurationPath: string;
  /** From the workspace root: what the tasks before this one write. */
  readonly outputs: readonly string[];
  readonly projectRoot: string;
  readonly workspaceRoot: string;
}

/** Arguments for listing what a configuration weighs. */
export interface ListGlobsArguments {
  readonly inputs: readonly ResolvedCodometerInput[];
  readonly projectRoot: string;
  readonly workspaceRoot: string;
}

/** A file, or a glob matching none, that no task writes. */
export interface NotBuiltFile {
  readonly file: string;
  /** Why git could not say whether it is source, if it could not. */
  readonly problem: string | undefined;
}
