import type {
  CalendarDatePickerBinding,
  DateRangeValue,
} from "../../../../../components/page/calendar-date-picker/calendar-date-picker.types";
import type { FilterDateRange } from "../../../../../components/querying/query-bar/components/filter-strip/filter-strip.types";
import type { UseCalendarDatePickerResult } from "../../../../page/use-calendar-date-picker/use-calendar-date-picker.types";
import type { CalendarNavigation } from "../../../use-calendar-navigation/use-calendar-navigation.types";
import type {
  LayoutName,
  TimelineScale,
} from "../../../use-layout-parameters/layout-names.types";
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
