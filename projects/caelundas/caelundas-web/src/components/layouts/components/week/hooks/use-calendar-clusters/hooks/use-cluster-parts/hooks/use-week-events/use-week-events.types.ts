import type { CalendarEventRecord } from "../../../../../../../calendar-loader/calendar-records.types";
import type { CalendarEventsContext } from "../../../../../../week.types";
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
