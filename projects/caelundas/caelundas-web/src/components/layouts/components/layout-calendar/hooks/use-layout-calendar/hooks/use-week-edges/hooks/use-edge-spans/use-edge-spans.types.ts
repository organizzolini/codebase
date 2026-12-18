import type { CalendarEventRecord } from "../../../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";

// 🏷️ Types

/**
 * What edge spans gives.
 */
export interface UseEdgeSpansResult {
  /**
   * The span of a long event's last day: from midnight to its.
   */
  getEndEdge: (
    event: CalendarEventRecord,
    into: number,
  ) => { end: Date; side: "end"; start: Date };
  /**
   * The milliseconds into its day a date falls at.
   */
  getMillisecondOfDay: (date: Date, timeZone: string) => number;
  /**
   * The span of a long event's first day: from its real start.
   */
  getStartEdge: (
    event: CalendarEventRecord,
    into: number,
  ) => { end: Date; side: "start"; start: Date };
}
