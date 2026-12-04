import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { CalendarEvent } from "@codebase/presentation";

// 🏷️ Types

/**
 * Maps a database event to the calendar's model.
 */
export interface UseCalendarEventsResult {
  /**
   * Maps a database event to the calendar's model, giving an instant one minute, since zero-length events draw nothing.
   */
  toCalendarEvent: (
    record: CalendarEventRecord,
  ) => CalendarEvent<CalendarEventRecord>;
  // TODO: Declare what the hook returns.
}
