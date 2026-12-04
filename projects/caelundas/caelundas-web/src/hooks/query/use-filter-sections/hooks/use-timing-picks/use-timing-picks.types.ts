import type { CalendarEventRecord } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventQueryPick } from "../../../../../components/calendar-events/event-query-menu/event-query-menu.types";

// 🏷️ Types

/**
 * Lists the timing rules an event can be filtered to.
 */
export interface UseTimingPicksResult {
  /**
   * The timing rules an event can be filtered to: days, start weekday and hour, duration.
   */
  listTimingPicks: (event: Readonly<CalendarEventRecord>) => {
    detail: string;
    icon: string;
    id: string;
    label: string;
    pick: EventQueryPick;
  }[];
  // TODO: Declare what the hook returns.
}
