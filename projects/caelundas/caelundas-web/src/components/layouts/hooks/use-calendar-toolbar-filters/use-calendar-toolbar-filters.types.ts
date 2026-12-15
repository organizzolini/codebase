import type {
  LayoutName,
  TimelineScale,
} from "../../../../hooks/use-layout-parameters/layout-names.types";
import type {
  CalendarDatePickerBinding,
  DateRangeValue,
} from "../../../query-bar/components/filter-strip/components/calendar-date-picker/calendar-date-picker.types";
import type { UseCalendarDatePickerResult } from "../../../query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker.types";
import type { FilterDateRange } from "../../../query-bar/components/filter-strip/filter-strip.types";
import type { CalendarNavigation } from "../use-calendar-navigation/use-calendar-navigation.types";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * Builds the toolbar's date picker; none without a range handler.
 */
export type CreateDatePicker = (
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
 * The period on screen and the filters to draw.
 */
export interface UseCalendarToolbarFiltersProperties {
  anchor: Date;
  createDatePicker: CreateDatePicker;
  filters?: ((date: FilterDateRange) => ReactNode) | undefined;
  lastDay?: string | undefined;
  layout: LayoutName;
  navigation: CalendarNavigation;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  scale: TimelineScale;
  timeZone: string;
}

/**
 * What toolbar filters gives.
 */
export interface UseCalendarToolbarFiltersResult {
  /**
   * The filters drawn with the date range, none without any.
   */
  toolbarFilters: ReactNode;
}
