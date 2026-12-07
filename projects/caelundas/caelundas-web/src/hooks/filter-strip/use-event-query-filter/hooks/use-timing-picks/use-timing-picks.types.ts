import type { CalendarEventRecord } from "../../../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventQueryPick } from "../../../../../components/events/event-query-menu/event-query-menu.types";

// 🏷️ Types

/**
 * What timing picks gives.
 */
export interface UseTimingPicksResult {
  /**
   * The timing rules an event can be filtered to: days, start.
   */
  listTimingPicks: (event: Readonly<CalendarEventRecord>) => {
    detail: string;
    icon: string;
    id: string;
    label: string;
    pick: EventQueryPick;
  }[];
}
