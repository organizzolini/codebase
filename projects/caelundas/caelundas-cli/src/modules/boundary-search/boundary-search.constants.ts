// 🔐 Private Constants

// 🔑 Public Constants

/** Factor a body's top speed is multiplied by when bounding how soon it can cross a boundary. */
export const SPEED_SAFETY_FACTOR = 1.25;

/** Minutes around a bracket the detector is tried at, nearest first. */
export const BOUNDARY_PROBE_OFFSETS_MINUTES = [0, 1, -1, 2, -2] as const;

/**
 * Days a search walks past a limit: over Mars's 780-day synodic period.
 */
export const LIMIT_EXTENSION_DAYS = 800;

/** Minutes between the grid points a leap may land on, widest first: a day, six hours, an hour. */
export const PROBE_GRID_MINUTES = [1440, 360, 60] as const;
