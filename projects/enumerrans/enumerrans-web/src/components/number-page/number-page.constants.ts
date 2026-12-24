// 🔐 Private Constants

// 🔑 Public Constants

// The API exposes no stored maximum, so this mirrors ingest's default --max.
/** The largest number with a page. */
export const MAX_NUMBER = 1_000_000;

/** A number's path segment: digits, with no leading zero. */
export const NUMBER_PATTERN = /^[1-9][0-9]*$/u;
