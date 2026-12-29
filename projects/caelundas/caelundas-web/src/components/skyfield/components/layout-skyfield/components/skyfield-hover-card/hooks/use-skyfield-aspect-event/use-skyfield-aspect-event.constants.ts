// 🔐 Private Constants

// 🔑 Public Constants

/** Matches the key of an aspect or eclipse attribute. */
export const ASPECT_OR_ECLIPSE_KEY =
  /^(?:simple-aspect|compound-aspect|eclipse-type)_/u;

/** Cooldown in milliseconds before a failed day is read again. */
export const FAILED_DAY_RETRY_MILLISECONDS = 30_000;
