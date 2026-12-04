import type { EventColorRule } from "../../../components/calendar-display/events-calendar/components/calendar-colors/calendar-colors.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";

// 🏷️ Types

/**
 * Colors events by the kind their tags fall under.
 */
export interface UseEventColorsResult {
  /**
   * Draws each event in the color `colorOf` gives it, or in none when colors are off so views use their default.
   */
  colorEvents: (
    events: readonly CalendarEventRecord[],
    enabled: boolean,
    colorOf?: (event: CalendarEventRecord) => null | string,
  ) => CalendarEventRecord[];
  /**
   * The color of an event's kind: that of its kind's rule, or none when it has no kind.
   */
  getEventColor: (event: CalendarEventRecord) => null | string;
  /**
   * The kind of an event: the most specific rule any of its tags falls under,
   * or none when no rule does.
   */
  getEventKind: (event: CalendarEventRecord) => EventColorRule | null;
  // TODO: Declare what the hook returns.
}
