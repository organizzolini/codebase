import type { CalendarViewName } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { ViewWindowOptions } from "../../../components/calendar-display/events-calendar/components/calendar-window/calendar-window.types";

// 🏷️ Types

/**
 * Tells whether a day is among those a view shows.
 */
export interface UseDayShownResult {
  /**
   * Whether a day, as `YYYY-MM-DD`, is among those a view shows around the day
   * it opens on.
   */
  isDayShown: (
    day: string,
    shown: Readonly<{
      anchor: Date;
      options?: ViewWindowOptions;
      view: CalendarViewName;
    }>,
  ) => boolean;
  // TODO: Declare what the hook returns.
}
