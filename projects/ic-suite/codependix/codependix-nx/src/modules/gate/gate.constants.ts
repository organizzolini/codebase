// 🔐 Private Constants

// 🔑 Public Constants

/** `globalThis` key for what this process registered of the swc hooks. */
export const TRANSPILER_GLOBAL_KEY = "__codependixTranspiler";

/** The check a gate runs: broken boundary rules. */
export const BOUNDARIES_CHECK = "boundaries";

/** Registration file for `configurationPath`; plugin options reach only `createNodes`. */
export const NX_CONFIGURATION_FILENAME = "nx.json";

/**
 * What the configuration refusal names when the executor's `configuration`
 * option is blank.
 */
export const EXECUTOR_OPTION_SURFACE = "`configuration` executor option";

/** Cached targets judge only themselves, or Nx replays stale passes. */
export const UNCACHEABLE_SELECTION_MESSAGE =
  "The codependix gate target judges projects its cache inputs do not cover, so it must set `cache: false`.";
