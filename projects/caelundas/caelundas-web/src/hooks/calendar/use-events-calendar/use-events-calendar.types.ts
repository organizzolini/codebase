import type { DateRangeValue } from "../../../components/calendar-controls/calendar-date-picker/calendar-date-picker.types";
import type { CalendarToolbarProperties } from "../../../components/calendar-controls/calendar-toolbar/calendar-toolbar";
import type { EventsDataset } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  CalendarViewName,
  TimelineScale,
} from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";

// 🏷️ Types

/**
 * Sets up the event calendar's date picker, layout and time zone.
 */
export interface UseEventsCalendarResult {
  /**
   * What the toolbar's date picker needs: the days shown now and where to apply a range; none without one.
   */
  createDatePicker: (
    context: Readonly<{
      agendaDays?: number | undefined;
      anchor: Date;
      onRangeChange?: ((range: DateRangeValue) => void) | undefined;
      scale: TimelineScale;
      timeZone: string;
      view: CalendarViewName;
    }>,
  ) => CalendarToolbarProperties["datePicker"];
  /**
   * How a view lays out: a phone's week scrolls sideways under a sticky hour column; every other view scrolls inside itself.
   */
  getViewLayout: (
    view: CalendarViewName,
    compact: boolean,
  ) => {
    classNames: Record<string, string>;
    contentClassName: string | undefined;
    scrollMode: "contained" | "page";
  };
  /**
   * The zone the calendar renders times in: the one the data's events were
   * computed for, or the browser's own before any data is known.
   */
  readTimeZone: (dataset: EventsDataset | null) => string;
  // TODO: Declare what the hook returns.
}
