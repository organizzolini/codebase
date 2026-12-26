import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** A list Nx handed over unvalidated; anything else reads as not a list. */
export const listSchema = z.array(z.unknown());

/** The options object of a registration, empty when there is none. */
export const recordSchema = z.record(z.string(), z.unknown()).catch({});

/** A string option that says something; anything else reads as absent. */
export const textSchema = z.string().min(1);

/** Name this plugin is registered under in a workspace's `nx.json`. */
export const CALLIDESCOPE_NX_PLUGIN_NAME = "@callidescope/nx";

/** Default inferred target names are prefixed, to group them and avoid collisions. */
export const DEFAULT_COMPARE_TARGET_NAME = "callidescope-compare";

/** Name of the inferred measure target. */
export const DEFAULT_MEASURE_TARGET_NAME = "callidescope-measure";

/** Name of the inferred per-project depth-lookup target. */
export const DEFAULT_DEPTH_TARGET_NAME = "callidescope-depth";

/** Name of the inferred per-project breadth-lookup target. */
export const DEFAULT_BREADTH_TARGET_NAME = "callidescope-breadth";

/** Named input a target hashes when the registration names none: every file of a project. */
export const DEFAULT_SOURCE_INPUT = "default";

/** Names the plugin option in a refusal of a missing configuration path. */
export const PLUGIN_CONFIGURATION_SURFACE = `The "configurationPath" option in the nx.json registration of ${CALLIDESCOPE_NX_PLUGIN_NAME}`;

/** Names the plugin option in a refusal of a missing project configuration path. */
export const PLUGIN_PROJECT_CONFIGURATION_SURFACE = `The "projectConfigurationPath" option in the nx.json registration of ${CALLIDESCOPE_NX_PLUGIN_NAME}`;

/** Names the plugin option in a refusal of a missing project tsconfig path. */
export const PLUGIN_PROJECT_TSCONFIG_SURFACE = `The "projectTsconfigPath" option in the nx.json registration of ${CALLIDESCOPE_NX_PLUGIN_NAME}`;

/** Names the executor option in a refusal of a missing configuration path. */
export const EXECUTOR_CONFIGURATION_SURFACE =
  'The "configuration" executor option';

/** Workspace-root project, skipped: it owns every other project's files. */
export const WORKSPACE_PROJECT_ROOT = ".";

/** Each option a former target's name was set by, and the one that replaced it. */
export const RENAMED_OPTIONS = {
  gateTargetName: "measureTargetName",
  traceTargetName: "measureTargetName",
};

/** Raised when the registration still sets a renamed option, which would otherwise be ignored. */
export class OptionRenamedError extends Error {
  constructor(removed: string, replacement: string) {
    super(
      `The "${removed}" option was renamed to "${replacement}" in ${CALLIDESCOPE_NX_PLUGIN_NAME}.`,
    );
    this.name = "OptionRenamedError";
  }
}
