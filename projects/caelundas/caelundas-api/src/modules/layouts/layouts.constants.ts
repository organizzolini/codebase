import { TimelineScale } from "./timeline-scale.entities";

// ♟️ Constants

/** Zone midnights lie up to a day from UTC's. */
export const BUFFER_DAYS = 1;

/** Milliseconds in a day. */
export const DAY_MILLISECONDS = 86_400_000;

const DAY_MINUTES = 1440;

/** Minutes per timeline column, at each scale. */
export const COLUMN_MINUTES: Readonly<Record<TimelineScale, number>> = {
  [TimelineScale.DAY]: 15,
  [TimelineScale.MONTH]: DAY_MINUTES,
  [TimelineScale.QUARTER]: 7 * DAY_MINUTES,
  [TimelineScale.WEEK]: DAY_MINUTES,
  [TimelineScale.YEAR]: 30.436_875 * DAY_MINUTES,
};

/** The timeline's scale when the request names none. */
export const DEFAULT_TIMELINE_SCALE = TimelineScale.MONTH;

// The month grid always draws six weeks, so it shows up to six days of the
// previous month and up to fourteen of the next; a whole week either side
// covers both.
/** Days of the previous month a month grid may show. */
export const MONTH_LEADING_DAYS = 7;

/** Days of the next month a month grid may show. */
export const MONTH_TRAILING_DAYS = 14;

/** Days in a week. */
export const WEEK_DAYS = 7;
