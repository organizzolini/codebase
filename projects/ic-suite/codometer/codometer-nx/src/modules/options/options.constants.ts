// 🔐 Private Constants

// 🔑 Public Constants

/** Name this plugin is registered under in a workspace's `nx.json`. */
export const CODOMETER_NX_PLUGIN_NAME = "@codometer/nx";

/** Default source-only measure target name; prefixed so Nx lists group it. */
export const DEFAULT_MEASURE_TARGET_NAME = "codometer-measure";

/** Default build measure target name; prefixed so Nx lists group it. */
export const DEFAULT_MEASURE_BUILD_TARGET_NAME = "codometer-measure-build";

/** Default name of the target whose compiled output is weighed. */
export const DEFAULT_BUILD_TARGET_NAME = "build";

/** Default change report target name; prefixed so Nx lists group it. */
export const DEFAULT_COMPARE_TARGET_NAME = "codometer-compare";

/** Each option that was renamed, beside its new name. */
export const RENAMED_OPTIONS: readonly (readonly [string, string])[] = [
  ["limitTargetName", "measureTargetName"],
  ["weighTargetName", "measureBuildTargetName"],
];

// 🚨 Errors

/** Raised when `buildTargetName` is true, which names no target. */
export class BuildTargetNameError extends Error {
  constructor() {
    super(
      'The "buildTargetName" option of @codometer/nx takes the name of a target, or false for none, not true.',
    );
    this.name = "BuildTargetNameError";
  }
}

/**
 * Raised when a registration or a target still sets `command`, which ran the
 * `codometer` binary before this plugin ran codometer in-process.
 */
export class CommandOptionRemovedError extends Error {
  constructor() {
    super(
      'The "command" option was removed in 0.1.0: @codometer/nx now runs codometer in-process.',
    );
    this.name = "CommandOptionRemovedError";
  }
}

/** Raised when a registration still sets an option under its old name. */
export class OptionRenamedError extends Error {
  constructor(removed: string, replacement: string) {
    super(
      `The "${removed}" option was renamed to "${replacement}" in @codometer/nx.`,
    );
    this.name = "OptionRenamedError";
  }
}
