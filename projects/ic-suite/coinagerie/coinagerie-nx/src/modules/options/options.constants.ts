// 🔐 Private Constants

// 🔑 Public Constants

/** Name this plugin is registered under in a workspace's `nx.json`. */
export const COINAGERIE_NX_PLUGIN_NAME = "@coinagerie/nx";

/** Default check target name; prefixed so Nx lists group it. */
export const DEFAULT_CHECK_TARGET_NAME = "coinagerie-check";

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
