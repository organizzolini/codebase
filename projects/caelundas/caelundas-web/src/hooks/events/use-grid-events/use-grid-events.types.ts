import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { CalendarEvent } from "@codebase/presentation";

// 🏷️ Types

/**
 * Lists the events the event calendar draws.
 */
export interface UseGridEventsResult {
  /**
   * The events the event calendar draws: none for the month, and for a block its long event.
   */
  toCalendarEvents: (
    events: readonly CalendarEventRecord[],
    context: Readonly<{
      isMonth: boolean;
      origins: ReadonlyMap<string, CalendarEventRecord>;
    }>,
  ) => CalendarEvent<CalendarEventRecord>[];
  // TODO: Declare what the hook returns.
}
