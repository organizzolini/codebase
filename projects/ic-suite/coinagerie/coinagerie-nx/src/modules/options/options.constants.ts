// 🔐 Private Constants

// 🔑 Public Constants

/** Name this plugin is registered under in a workspace's `nx.json`. */
export const COINAGERIE_NX_PLUGIN_NAME = "@coinagerie/nx";

/** Default target names; prefixed so Nx lists group them. */
export const DEFAULT_COMPARE_TARGET_NAME = "coinagerie-compare";

/** Name of the inferred measure target. */
export const DEFAULT_MEASURE_TARGET_NAME = "coinagerie-measure";

// 🚨 Errors

/**
 * Raised when a registration or a target still sets `command`, which ran the
 * `coinagerie` binary before this plugin ran coinagerie in-process.
 */
export class CommandOptionRemovedError extends Error {
  constructor() {
    super(
      'The "command" option was removed in 0.1.0: @coinagerie/nx now runs coinagerie in-process.',
    );
    this.name = "CommandOptionRemovedError";
  }
}

/** Raised when the registration still sets the renamed option, which would otherwise be ignored. */
export class OptionRenamedError extends Error {
  constructor() {
    super(
      `The "checkTargetName" option was renamed to "measureTargetName" in ${COINAGERIE_NX_PLUGIN_NAME}.`,
    );
    this.name = "OptionRenamedError";
  }
}
