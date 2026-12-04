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

/** The chip a weekday name and a day's number are drawn in. */
export const DAY_CHIP_CLASS_NAME =
  "bg-background inline-flex h-6 items-center rounded-md border px-1.5 text-xs font-medium whitespace-nowrap";

/** The milliseconds in a day. */
export const MILLISECONDS_PER_DAY = 86_400_000;
