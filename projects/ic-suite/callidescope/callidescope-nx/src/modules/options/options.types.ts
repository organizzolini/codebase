// 🏷️ Types

import type { TargetConfiguration } from "@nx/devkit";

/** Options accepted from this plugin's `nx.json` registration. */
export interface CallidescopePluginOptions {
  /** Name of the inferred per-project breadth-lookup target. */
  readonly breadthTargetName: string;
  /** Name of the inferred compare target. */
  readonly compareTargetName: string;
  /** Where the callidescope configuration lives, workspace-root relative. */
  readonly configurationPath: string;
  /** Name of the inferred per-project depth-lookup target. */
  readonly depthTargetName: string;
  /** Extra cache inputs for every inferred target, in Nx's syntax. */
  readonly inputs: readonly PluginInput[];
  /** Name of the inferred measure target. */
  readonly measureTargetName: string;
  /** Where each project keeps its own configuration, project-root relative. No default, and never searched for. */
  readonly projectConfigurationPath: string;
  /** Where each project keeps its TypeScript configuration, project-root relative. No default, and never searched for. */
  readonly projectTsconfigPath: string;
  /** Named input each target hashes for a project and, as `^`, its dependencies. */
  readonly sourceInput: string;
}

/** One Nx cache input: a string or an object. */
export type PluginInput = NonNullable<TargetConfiguration["inputs"]>[number];
