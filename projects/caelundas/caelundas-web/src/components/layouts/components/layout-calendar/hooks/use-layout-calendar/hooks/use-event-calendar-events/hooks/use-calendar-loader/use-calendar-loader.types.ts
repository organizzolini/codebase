import type { CalendarEventRecord } from "../../../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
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
