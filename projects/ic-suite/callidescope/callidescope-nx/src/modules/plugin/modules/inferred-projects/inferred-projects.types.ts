// 🏷️ Types

import type { CallidescopePluginOptions } from "../../../options/options.types";
import type { ResolvedCallidescopeConfiguration } from "@callidescope/input";

/** The workspace Nx is building a graph of, and how the plugin is registered. */
export interface ReadInferredProjectsArguments {
  /** `undefined` when the workspace configuration cannot load. */
  readonly configuration: ResolvedCallidescopeConfiguration | undefined;
  readonly pluginOptions: CallidescopePluginOptions;
  /** The manifests Nx matched, from the workspace root. */
  readonly projectConfigurationFiles: readonly string[];
  readonly workspaceRoot: string;
}
