// 🏷️ Types

import type { Instance } from "@conformetry/core";
import type { ConformetryConfiguration } from "@conformetry/interface";

/** Arguments for collecting instances by the project they belong to. */
export interface FindInstancesArguments {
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

/** Arguments for collecting the instances of several projects. */
export interface FindInstancesByProjectArguments extends FindInstancesArguments {
  readonly projects: readonly ProjectScope[];
}

/** Arguments for collecting the instances that belong to one project. */
export interface FindProjectInstancesArguments extends FindInstancesArguments {
  readonly project: ProjectScope;
}

/** Arguments for naming the instances that no target checks. */
export interface FindUncheckedInstancesArguments extends FindInstancesArguments {
  /** The projects that get no target, though they may hold instances. */
  readonly excludedProjects: readonly ProjectScope[];
  /** The folder of every project, those left out included. */
  readonly projectRoots: readonly string[];
}

/** One Nx project, reduced to what instance scoping needs. */
export interface ProjectScope {
  readonly name: string;
  /** Project root, relative to the workspace root. */
  readonly root: string;
  readonly tags: string[];
}
