// 🔐 Private Constants

// 🔑 Public Constants

/** Name this plugin is registered under in a workspace's `nx.json`. */
export const CODOMETER_NX_PLUGIN_NAME = "@codometer/nx";

/** Default source-only limit target name; prefixed so Nx lists group it. */
export const DEFAULT_LIMIT_TARGET_NAME = "codometer-limit";

/** Default packaged-size target name; prefixed so Nx lists group it. */
export const DEFAULT_WEIGH_TARGET_NAME = "codometer-weigh";

// 🚨 Errors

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
