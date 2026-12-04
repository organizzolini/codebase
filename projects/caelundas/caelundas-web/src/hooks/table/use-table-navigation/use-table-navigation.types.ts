import type { CalendarNavigation } from "../../../components/calendar-controls/calendar-navigation-group/calendar-navigation-group.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";

// 🏷️ Types

/**
 * Steps the table through its days, lists its events and opens or closes its groups.
 */
export interface UseTableNavigationResult {
  /**
   * What the toolbar calls on the table: the days it lists a period at a time, stepped forward or back, and today.
   */
  createTableNavigation: (
    context: Readonly<{
      anchor: Date;
      dayCount: number;
      onDateChange: (date: Date) => void;
      timeZone: string;
    }>,
  ) => CalendarNavigation;
  /**
   * The events the table lists: those listed within the days from the anchor, in the data's zone.
   */
  listTableEvents: (
    context: Readonly<{
      anchor: Date;
      dayCount: number;
      events: readonly CalendarEventRecord[];
      timeZone: string;
    }>,
  ) => CalendarEventRecord[];
  /**
   * The open groups with one more opened, or closed again if it was open.
   */
  toggleExpanded: (expanded: ReadonlySet<string>, id: string) => Set<string>;
  // TODO: Declare what the hook returns.
}
