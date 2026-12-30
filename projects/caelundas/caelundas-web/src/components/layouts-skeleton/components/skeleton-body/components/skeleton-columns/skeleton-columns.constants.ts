import type { SkeletonSlot } from "./skeleton-columns.types";

// 🔐 Private Constants

const HOURS_PER_DAY = 24;

// 🔑 Public Constants

/**
 * An all-day row: its name, then its pills.
 */
export const ALL_DAY_ROW_CLASS_NAME = "flex min-h-9 shrink-0 border-b";

/**
 * How many days each layout stands side by side.
 */
export const COLUMN_COUNTS = {
  "calendar-day": 1,
  "calendar-week": 7,
} as const;

/**
 * The hour a grid opens scrolled to, save on a phone.
 */
export const OPENING_HOUR = 7;

/**
 * The hours a column rules, as the grid labels them.
 */
export const HOURS = Array.from({ length: HOURS_PER_DAY }, (_, hour) => ({
  hour,
  label: `${String(hour % 12 || 12)} ${hour < 12 ? "AM" : "PM"}`,
}));

/**
 * The height of an hour, in rem.
 */
export const HOUR_REM = 4;

/**
 * The events of four kinds of day.
 */
export const DAY_SLOTS: readonly (readonly SkeletonSlot[])[] = [
  [
    { hours: 1, start: 8 },
    { hours: 1.5, start: 12 },
  ],
  [
    { hours: 1, start: 9 },
    { hours: 1, start: 13 },
    { hours: 2, start: 15 },
  ],
  [
    { hours: 1, start: 10 },
    { hours: 1, start: 14 },
  ],
  [{ hours: 1.5, start: 11 }],
];
