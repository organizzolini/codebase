import type { CalendarEventsContext } from "../../../../../components/layouts/layout-calendar/components/layout-calendar-week/layout-calendar-week.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { CalendarEvent } from "@codebase/presentation";

// 🏷️ Types

/**
 * What week events gives.
 */
export interface UseWeekEventsResult {
  /**
   * The events the event calendar draws: none for the month.
   */
  toCalendarEvents: (
    events: readonly CalendarEventRecord[],
    context: Readonly<CalendarEventsContext>,
  ) => CalendarEvent<CalendarEventRecord>[];
}
