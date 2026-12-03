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
 * What a month without a handler for its bars' state does.
 */
export const NOTHING = (): void => {};

/**
 * The classes the month draws on, unless it is handed its own.
 */
export const MONTH_CLASS_NAME =
  "flex min-h-0 flex-1 flex-col overflow-auto border-t";
