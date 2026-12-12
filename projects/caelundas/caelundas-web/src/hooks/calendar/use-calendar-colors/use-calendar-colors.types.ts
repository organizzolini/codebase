import type { EventColorRule } from "../../../components/querying/query-bar/components/query-data/components/data-colors/calendar-colors.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * What calendar colors gives.
 */
export interface UseCalendarColorsResult {
  /**
   * Draws each event in the color `colorOf` gives.
   */
  colorEvents: (
    events: readonly CalendarEventRecord[],
    enabled: boolean,
    colorOf?: (event: CalendarEventRecord) => null | string,
  ) => CalendarEventRecord[];
  /**
   * The color of an event's kind: that of its kind's rule.
   */
  getEventColor: (event: CalendarEventRecord) => null | string;
  /**
   * The kind of an event: the most specific rule any.
   */
  getEventKind: (event: CalendarEventRecord) => EventColorRule | null;
}
