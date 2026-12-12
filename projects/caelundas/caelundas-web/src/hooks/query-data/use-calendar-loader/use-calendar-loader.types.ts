import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { CalendarEvent } from "@codebase/presentation";

// 🏷️ Types

/**
 * What the calendar loader gives.
 */
export interface UseCalendarLoaderResult {
  /**
   * Maps a database event to the calendar's model, giving an instant.
   */
  toCalendarEvent: (
    record: CalendarEventRecord,
  ) => CalendarEvent<CalendarEventRecord>;
}
