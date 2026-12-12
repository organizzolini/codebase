import type { DayOpener } from "../../../../../components/layouts/layout-calendar/components/layout-calendar-month/layout-calendar-month.types";
import type { DateRangeValue } from "../../../../../components/page/calendar-date-picker/calendar-date-picker.types";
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
