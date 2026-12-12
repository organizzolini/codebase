// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Gap and minimum count per layout for merging.
 */
export const CLUSTER_TUNING = {
  day: { gapMinutes: 10, minimum: 4 },
  week: { gapMinutes: 15, minimum: 2 },
} as const;

/**
 * What a layout that merges nothing is handed in place of a tuning.
 */
export const NO_TUNING = { gapMinutes: 0, minimum: 0 } as const;
