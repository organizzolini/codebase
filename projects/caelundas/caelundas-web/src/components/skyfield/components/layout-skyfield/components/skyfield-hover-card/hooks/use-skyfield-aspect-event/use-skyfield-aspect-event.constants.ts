// 🔐 Private Constants

// 🔑 Public Constants

/** Matches the key of an aspect or eclipse tag. */
export const ASPECT_OR_ECLIPSE_KEY =
  /^(?:simple-aspect|compound-aspect|eclipse)_/u;

/** Cooldown in milliseconds before a failed day is read again. */
export const FAILED_DAY_RETRY_MILLISECONDS = 30_000;
