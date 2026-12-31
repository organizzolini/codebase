// 🏷️ Types

import type { CodometerPluginOptions } from "../../../options/options.types";
import type { NamedInputs } from "../../plugin.types";

/** Arguments for building the targets of the projects that are measured. */
export interface BuildTargetsArguments {
  /** The projects a change report can be made of. */
  readonly compared: ReadonlySet<string>;
  /** Those of `nx.json`. */
  readonly namedInputs: NamedInputs;
  readonly pluginOptions: CodometerPluginOptions;
  /** Every project, from the workspace root. */
  readonly projectRoots: readonly string[];
  readonly workspaceRoot: string;
}
