// 🔐 Private Constants

// 🔑 Public Constants

/** How long Base UI waits to call a touch a long press. */
export const LONG_PRESS_MILLISECONDS = 500;

/** Why Base UI closes a tooltip its own trigger was tapped on. */
export const TAP_ECHO_REASONS: ReadonlySet<string> = new Set([
  "trigger-hover",
  "trigger-press",
]);
