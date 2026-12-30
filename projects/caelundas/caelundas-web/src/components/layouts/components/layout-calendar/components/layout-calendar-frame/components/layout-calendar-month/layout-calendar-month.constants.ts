// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Groups a day cell lists before +N more groups.
 */
export const MONTH_GROUP_CAP = 10;

export const DAYS_PER_WEEK = 7;

/**
 * The classes the month draws on, unless it is handed its own.
 */
export const MONTH_CLASS_NAME = "flex flex-1 flex-col border-t";

/**
 * A day cell's classes, unless handed its own; outside days dim.
 */
export const MONTH_CELL_CLASS_NAME =
  "flex min-h-0 min-w-0 flex-col gap-0.5 overflow-y-auto border-e p-1 max-md:p-0.5 last:border-e-transparent data-outside:opacity-60";

/** The pill a weekday name and a day's number are drawn in. */
export const DAY_PILL_CLASS_NAME =
  "bg-background inline-flex h-6 items-center rounded-md border px-1.5 max-md:px-1 max-[22rem]:px-0 text-xs font-medium whitespace-nowrap";

/** What the pill of today, or of its month, adds. */
export const TODAY_PILL_CLASS_NAME =
  "bg-primary text-primary-foreground border-transparent";

/** The milliseconds in a day. */
export const MILLISECONDS_PER_DAY = 86_400_000;
