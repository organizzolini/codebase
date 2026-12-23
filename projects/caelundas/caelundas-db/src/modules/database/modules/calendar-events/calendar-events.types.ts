import type { Moment } from "moment-timezone";

// 🏷️ Types

/**
 * A stored instant, or `-Infinity` or `Infinity` for an open edge.
 */
export type CalendarEdge = Moment | number;
