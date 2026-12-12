// 🔐 Private Constants

const WEEKS = 6;

const DAYS_PER_WEEK = 7;

// 🔑 Public Constants

/**
 * Stills every pulse for a reader who asked for less motion.
 */
export const REDUCED_MOTION =
  "motion-reduce:[&_[data-slot=skeleton]]:animate-none";

/**
 * The widths of the event bars a day holds, in turn.
 */
export const DAY_BARS: readonly (readonly string[])[] = [
  ["w-full", "w-full"],
  ["w-full"],
  ["w-full", "w-2/3"],
  [],
  ["w-1/2", "w-full"],
  ["w-full"],
  ["w-2/3"],
];

export const WEEKDAY_KEYS = Array.from(
  { length: DAYS_PER_WEEK },
  (_, index) => `weekday-${String(index)}`,
);

export const CELLS = Array.from(
  { length: WEEKS * DAYS_PER_WEEK },
  (_, index) => `cell-${String(index)}`,
).map((id, index) => ({
  // Each bar is keyed by its place, since a day may hold two of one width.
  bars: (DAY_BARS[index % DAY_BARS.length] ?? []).map((width, position) => ({
    key: `${id}-bar-${String(position)}`,
    width,
  })),
  id,
}));
