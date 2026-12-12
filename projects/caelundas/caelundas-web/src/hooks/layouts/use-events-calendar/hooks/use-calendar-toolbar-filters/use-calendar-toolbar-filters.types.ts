import type { DateRangeValue } from "../../../../../components/page/calendar-date-picker/calendar-date-picker.types";
import type { FilterDateRange } from "../../../../../components/querying/query-bar/components/filter-strip/filter-strip.types";
import type {
  LayoutName,
  TimelineScale,
} from "../../../../layout/use-layout-parameters/layout-names.types";
import type { CalendarNavigation } from "../../../use-calendar-navigation/use-calendar-navigation.types";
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
