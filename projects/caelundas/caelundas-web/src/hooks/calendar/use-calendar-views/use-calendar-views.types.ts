import type {
  CalendarViewName,
  GridViewName,
} from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { CalendarView } from "@codebase/presentation";

// 🏷️ Types

/**
 * Picks the view to show and the calendar's view for one.
 */
export interface UseCalendarViewsResult {
  /**
   * The view to show when the link names none: the table, which reads at a
   * phone's width, or the whole month on anything wider.
   */
  getDefaultCalendarView: (isWide: boolean) => CalendarViewName;
  /**
   * The calendar's view for one of the app's; the table, timeline and metric layouts have none.
   */
  toEventCalendarView: (view: GridViewName) => CalendarView;
  // TODO: Declare what the hook returns.
}
