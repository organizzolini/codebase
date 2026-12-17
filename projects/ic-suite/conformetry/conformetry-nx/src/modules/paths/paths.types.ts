// 🏷️ Types

import type { Tree } from "@nx/devkit";

/** Where a generator's instances live, as the directories new ones may go. */
export interface AllowedDirectories {
  /**
   * Whether a destination outside `patterns` is refused. False when the
   * instances are literal paths, which name known projects rather than a rule.
   */
  readonly enforced: boolean;
  /** Workspace-relative globs, where `*` stands for one folder name. */
  readonly patterns: string[];
}

/** Where a generator's units live, and the folder a nested one goes in. */
export interface GeneratorScope {
  readonly childFolder: string | undefined;
  readonly directory: string;
}

/** Arguments for deciding where a generator writes. */
export interface ResolveGenerationPathArguments {
  readonly configurationPath: string;
  /**
   * The generator run, whose scope confines the write. Optional: without one, the
   * inferred layout applies.
   */
  readonly generatorName?: string | undefined;
  /** The generator's own inputs, such as `project`, `module`, and `name`. */
  readonly inputs: Record<string, string | undefined>;
  readonly tree: Tree;
  readonly workspaceRoot: string;
}
