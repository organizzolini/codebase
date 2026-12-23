// 🔐 Private Constants

// 🔑 Public Constants

/** The `--max` when none is given. */
export const DEFAULT_MAX = 10_000;

/** The largest `--max`; the README gives timings. */
export const MAX_NUMBER = 50_000;

/** Rows per insert statement, which bounds its parameters. */
export const BATCH_SIZE = 1000;
