// 🔐 Private Constants

// 🔑 Public Constants

/** Milliseconds in one minute. */
export const MILLISECONDS_PER_MINUTE = 60_000;

/** Minutes in one day. */
export const MINUTES_PER_DAY = 1440;

/** Factor a body's top speed is multiplied by when bounding how soon it can cross a boundary. */
export const SPEED_SAFETY_FACTOR = 1.25;

/** Minutes around a bracket the detector is tried at, nearest first. */
export const BOUNDARY_PROBE_OFFSETS_MINUTES = [0, 1, -1, 2, -2] as const;

/**
 * Days a search walks past a limit: over Mars's 780-day synodic period.
 */
export const LIMIT_EXTENSION_DAYS = 800;
