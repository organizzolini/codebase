import type { DateSpan } from "../../../../../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * What edge spans gives.
 */
export interface UseEdgeSpansResult {
  /**
   * The span of an event's last day, from its midnight.
   */
  getEndEdge: (
    event: DateSpan,
    timeZone: string,
    lastDay: string,
  ) => { end: Date; side: "end"; start: Date };
  /**
   * The span of an event's first day, from its start.
   */
  getStartEdge: (
    event: DateSpan,
    timeZone: string,
    nextDay: string,
  ) => { end: Date; side: "start"; start: Date };
}
