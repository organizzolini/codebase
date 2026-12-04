import type { CalendarEventRecord } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";

// 🏷️ Types

/**
 * Builds the blocks of a long event's first and last days.
 */
export interface UseEdgeSpansResult {
  /**
   * A block standing for a long event over a stretch inside one of its days.
   */
  createBlock: (
    event: CalendarEventRecord,
    edge: Readonly<{ end: Date; side: "end" | "start"; start: Date }>,
  ) => CalendarEventRecord;
  /**
   * The span of a long event's last day: from midnight to its real end.
   */
  getEndEdge: (
    event: CalendarEventRecord,
    into: number,
  ) => { end: Date; side: "end"; start: Date };
  /**
   * The milliseconds from the zone's midnight to an instant.
   */
  getMillisecondOfDay: (date: Date, timeZone: string) => number;
  /**
   * The span of a long event's first day: from its real start to midnight.
   */
  getStartEdge: (
    event: CalendarEventRecord,
    into: number,
  ) => { end: Date; side: "start"; start: Date };
  // TODO: Declare what the hook returns.
}
