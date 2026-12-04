import type {
  DateRangeValue,
  DateWindowSearch,
} from "../../../components/calendar-controls/calendar-date-picker/calendar-date-picker.types";
import type { CalendarViewName } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";

// 🏷️ Types

/**
 * Reads a picked range: its days, its text, its dates and the link's window for it.
 */
export interface UsePickerRangeResult {
  /**
   * How many days a range holds, both ends included.
   */
  countRangeDays: (range: DateRangeValue) => number;
  /**
   * Reads a range as one day or `from – to`, the form the toolbar's titles take.
   */
  formatRange: (range: DateRangeValue) => string;
  /**
   * A `YYYY-MM-DD` day as the picker's calendar draws it, at local midnight.
   */
  toLocalDate: (day: string) => Date;
  /**
   * The `YYYY-MM-DD` day of a date the picker's calendar handed back.
   */
  toLocalDay: (date: Date) => string;
  /**
   * The link's window for a range: the table's days, the timeline's fitting scale, or the first day.
   */
  toWindowSearch: (
    view: CalendarViewName,
    range: DateRangeValue,
  ) => DateWindowSearch;
  // TODO: Declare what the hook returns.
}
