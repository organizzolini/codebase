import type { DayOpener } from "../../../../components/layouts/components/layout-calendar/components/time-label/time-label.types";
import type { DateRangeValue } from "../../../../components/query-bar/components/filter-strip/components/calendar-date-picker/calendar-date-picker.types";
import type { LayoutName, TimelineScale } from "../../layout-names.types";

// 🏷️ Types

/**
 * The handlers that change layout, days and scale.
 */
export interface UseLayoutResult {
  /** Turns the comparison on or off. */
  handleCompareChange: (enabled: boolean) => void;
  /** Opens the layout below a day. */
  handleDayOpen: DayOpener;
  /** Switches the layout. */
  handleLayoutChange: (layout: LayoutName) => void;
  /** Writes the range a layout shows. */
  handleRangeChange: (layout: LayoutName, range: DateRangeValue) => void;
  /** Sets the timeline scale. */
  handleScaleChange: (scale: TimelineScale) => void;
}
