import type { DayOpener } from "../../../../components/layouts/components/layout-calendar/components/time-label/time-label.types";
import type { DateRangeValue } from "../../../../components/query-bar/components/filter-strip/components/calendar-date-picker/calendar-date-picker.types";
import type { LayoutName, TimelineScale } from "../../layout-names.types";

// 🏷️ Types

/**
 * The handlers that change layout, days and scale.
 */
export interface UseLayoutResult {
  handleCompareChange: (enabled: boolean) => void;
  handleDayOpen: DayOpener;
  handleLayoutChange: (layout: LayoutName) => void;
  handleRangeChange: (layout: LayoutName, range: DateRangeValue) => void;
  handleScaleChange: (scale: TimelineScale) => void;
}
