// 🔐 Private Constants

// 🔑 Public Constants

/** How long one batch may take: a batch never answered would hold up every later read. */
export const BATCH_TIMEOUT_MILLISECONDS = 30_000;

/** Events read at a time: what one request holds before its filter, and how long it blocks. */
export const EVENT_BATCH_SIZE = 5000;

/** Matching events one read may hold: about two unfiltered years, near 110 MB of the 268 MB heap a 384Mi pod has. */
export const MAXIMUM_EVENTS = 110_000;
