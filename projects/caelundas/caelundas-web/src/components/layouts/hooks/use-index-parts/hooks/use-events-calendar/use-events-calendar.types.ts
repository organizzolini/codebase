import type {
  CalendarDatePickerBinding,
  DateRangeValue,
} from "../../../../../query-bar/components/filter-strip/components/filter-facet-date-range/components/calendar-date-picker/calendar-date-picker.types";
import type { EventsDataset } from "../../../../components/calendar-loader/calendar-records.types";
import type { UseCalendarDatePickerResult } from "../../../use-calendar-date-picker/use-calendar-date-picker.types";
import type {
  LayoutName,
  TimelineScale,
} from "../../../use-layout-parameters/layout-names.types";

// 🏷️ Types

/**
 * What events calendar gives.
 */
export interface UseEventsCalendarResult {
  /**
   * What the toolbar's date picker needs: the days shown now.
   */
  createDatePicker: (
    context: Readonly<{
      anchor: Date;
      dates: Pick<UseCalendarDatePickerResult, "getPickerRange">;
      lastDay?: string | undefined;
      layout: LayoutName;
      onRangeChange?: ((range: DateRangeValue) => void) | undefined;
      scale: TimelineScale;
      timeZone: string;
    }>,
  ) => CalendarDatePickerBinding | undefined;
  /**
   * The class names of the layout under the toolbar: a phone's fills the viewport less a strip.
   */
  getLayoutClassName: (compact: boolean) => string;
  /**
   * How a layout lays out: a phone's week scrolls sideways under.
   */
  getLayoutGeometry: (
    layout: LayoutName,
    compact: boolean,
  ) => {
    classNames: Record<string, string>;
    contentClassName: string | undefined;
    scrollMode: "contained" | "page";
  };
  /**
   * The zone the calendar renders times in: the one the data's.
   */
  readTimeZone: (dataset: EventsDataset | null) => string;
}
