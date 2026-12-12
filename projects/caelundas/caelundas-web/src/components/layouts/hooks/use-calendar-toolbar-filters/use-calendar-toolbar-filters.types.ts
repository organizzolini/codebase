import type { DateRangeValue } from "../../../query-bar/components/filter-strip/components/filter-facet-date-range/components/calendar-date-picker/calendar-date-picker.types";
import type { FilterDateRange } from "../../../query-bar/components/filter-strip/filter-strip.types";
import type { CalendarNavigation } from "../use-calendar-navigation/use-calendar-navigation.types";
import type {
  LayoutName,
  TimelineScale,
} from "../use-layout-parameters/layout-names.types";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * The period on screen and the filters to draw.
 */
export interface UseCalendarToolbarFiltersProperties {
  anchor: Date;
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
