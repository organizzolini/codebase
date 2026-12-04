import { TimelineScale } from "./timeline-scale.entities";

// ♟️ Constants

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
