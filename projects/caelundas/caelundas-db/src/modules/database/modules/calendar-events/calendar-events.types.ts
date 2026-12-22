import type { Moment } from "moment-timezone";

// 🏷️ Types

/**
 * A stored instant: a `Moment`, or `-Infinity` (a start before the ephemeris data) or `Infinity` (an end after it).
 */
export type CalendarInstant = Moment | number;
