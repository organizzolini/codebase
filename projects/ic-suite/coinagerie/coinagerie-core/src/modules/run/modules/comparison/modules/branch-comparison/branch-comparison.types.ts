// 🏷️ Types

import type { Side } from "@codebase/processes";

/** The folders one comparison covers, from the working directory. */
export interface ComparedDirectories extends Record<Side, readonly string[]> {
  /** Folders covered on both sides, holding a project or not. */
  readonly former: readonly string[];
}

/** Which two refs to compare, and what of them. */
export interface CompareReferencesArguments {
  /** The ref the branch left, `main` or `origin/main` by default. */
  readonly base?: string | undefined;
  /** Project folders from the working directory, as the head has them; all when empty. */
  readonly directories?: readonly string[] | undefined;
  /**
   * Folders to cover on both sides which, unlike `directories`, may hold no
   * project: a host saw a project's configuration deleted from each.
   */
  readonly formerDirectories?: readonly string[] | undefined;
  /** The ref compared, the working tree by default. */
  readonly head?: string | undefined;
  /** Where each project holds its configuration, from its folder. */
  readonly projectConfigurationPath: string;
  /** The workspace root. */
  readonly workingDirectory: string;
}
