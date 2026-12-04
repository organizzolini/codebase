import type {
  DatePickerMode,
  DateRangeValue,
} from "../../../components/calendar-controls/calendar-date-picker/calendar-date-picker.types";
import type {
  CalendarViewName,
  TimelineScale,
} from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";

// 🏷️ Types

/**
 * Finds the period and range the date picker shows.
 */
export interface UsePickerPeriodResult {
  /**
   * The span of a mode that holds a day.
   */
  getPeriod: (
    mode: DatePickerMode,
    day: string,
    offset?: number,
  ) => DateRangeValue;
  /**
   * The days a view shows now, which the picker opens on.
   */
  getPickerRange: (
    view: CalendarViewName,
    anchor: Date,
    options: Readonly<{
      agendaDays?: number | undefined;
      scale?: TimelineScale | undefined;
    }>,
  ) => DateRangeValue;
  /**
   * A `YYYY-MM-DD` day as a UTC midnight.
   */
  toUtc: (day: string) => number;
  // TODO: Declare what the hook returns.
}
