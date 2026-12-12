// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Stills every pulse for a reader who asked for less motion.
 */
export const REDUCED_MOTION =
  "motion-reduce:[&_[data-slot=skeleton]]:animate-none";

/**
 * Each chart's column heights, as shares of the plot's.
 */
export const CHART_COLUMNS: readonly (readonly number[])[] = [
  [78, 84, 8, 10, 2, 7, 92],
  [68, 86, 6, 12, 3, 10, 100],
  [60, 92, 5, 14, 2, 9, 88],
  [45, 72, 10, 8, 4, 12, 64],
];

/**
 * How many cards the Totals' grid holds.
 */
export const CARD_COUNT = 6;

/**
 * Each metric layout's grid: two charts across a wide page and one on a narrow one, cards in as many columns as fit.
 */
export const GRID_CLASS_NAMES = {
  charts:
    "grid h-full grid-cols-1 content-start gap-4 overflow-hidden p-4 lg:grid-cols-2",
  totals:
    "grid grid-cols-1 gap-4 overflow-hidden p-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4",
} as const;

/**
 * What each metric layout announces while it loads.
 */
export const LABELS = {
  charts: "Loading charts",
  totals: "Loading totals",
} as const;
