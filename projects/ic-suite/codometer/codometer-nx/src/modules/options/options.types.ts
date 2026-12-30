// 🏷️ Types

import type { TargetConfiguration } from "@nx/devkit";

/** Options accepted from this plugin's `nx.json` registration. */
export interface CodometerPluginOptions {
  /** Target whose output is weighed; false weighs whatever is there. */
  readonly buildTargetName: false | string;
  /** Name of the inferred change report target. */
  readonly compareTargetName: string;
  /** The configuration declaring `changes`, workspace-root relative. No compare target without it. */
  readonly configurationPath: string | undefined;
  /** Extra cache inputs for every cached target, in Nx's syntax. */
  readonly inputs: readonly PluginInput[];
  /** Name of the inferred per-project build measure target. */
  readonly measureBuildTargetName: string;
  /** Name of the inferred per-project source-only measure target. */
  readonly measureTargetName: string;
  /** Required. Each project's configuration path, relative to its root. */
  readonly projectConfigurationPath: string;
  /** The build measure's source, of a project and its dependencies: a named input. */
  readonly sourceInput: string | undefined;
}

/** One Nx cache input: a string or an object. */
export type PluginInput = NonNullable<TargetConfiguration["inputs"]>[number];
