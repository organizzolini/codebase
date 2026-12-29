// 🏷️ Types

import type { Instance } from "@conformetry/core";
import type { ConformetryConfiguration } from "@conformetry/interface";

/** Arguments for collecting the instances that belong to one project. */
export interface FindProjectInstancesArguments extends FindUncheckedInstancesArguments {
  readonly project: ProjectScope;
}

/** Arguments for collecting the instances that belong to no project. */
export interface FindUncheckedInstancesArguments {
  readonly configuration: ConformetryConfiguration;
  /**
   * Shared across one pass's projects, so a workspace-wide glob is expanded once.
   * Omit it and every call globs for itself.
   */
  readonly discoveryCache?: Map<string, Instance[]>;
  /** Every project's folder; found in the workspace when omitted. */
  readonly projectRoots?: readonly string[];
  readonly workspaceRoot: string;
}

/** One Nx project, reduced to what instance scoping needs. */
export interface ProjectScope {
  readonly name: string;
  /** Project root, relative to the workspace root. */
  readonly root: string;
  readonly tags: string[];
}
