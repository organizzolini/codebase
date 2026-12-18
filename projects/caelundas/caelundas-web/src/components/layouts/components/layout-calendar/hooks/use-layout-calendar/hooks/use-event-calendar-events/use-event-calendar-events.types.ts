import type { CalendarEventRecord } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { CalendarEventsContext } from "../../../../components/layout-calendar-week/layout-calendar-week.types";
import type { CalendarEvent } from "@codebase/presentation";

// 🏷️ Types

/**
 * What event calendar events gives.
 */
export interface UseEventCalendarEventsResult {
  /**
   * The events the event calendar draws: none for the month.
   */
  toCalendarEvents: (
    events: readonly CalendarEventRecord[],
    context: Readonly<CalendarEventsContext>,
  ) => CalendarEvent<CalendarEventRecord>[];
}
