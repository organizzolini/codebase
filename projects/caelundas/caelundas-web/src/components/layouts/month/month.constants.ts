// ♟️ Constants

/**
 * The weekday names over the columns, from Sunday.
 */
export const WEEKDAY_NAMES = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
] as const;

/**
 * Groups a day cell lists before +N more groups.
 */
export const MONTH_GROUP_CAP = 10;

export const DAYS_PER_WEEK = 7;

/**
 * The classes the month draws on, unless it is handed its own.
 */
export const MONTH_CLASS_NAME = "flex flex-1 flex-col border-t";

/** The milliseconds in a day, which dates drawn at noon UTC are whole multiples of. */
export const MILLISECONDS_PER_DAY = 86_400_000;
