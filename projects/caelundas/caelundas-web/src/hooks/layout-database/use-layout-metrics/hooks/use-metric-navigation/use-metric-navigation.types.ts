import type { DateRangeValue } from "../../../../../components/page/calendar-date-picker/calendar-date-picker.types";
import type { CalendarNavigation } from "../../../../calendar/use-calendar-navigation/use-calendar-navigation.types";

// 🏷️ Types

/**
 * The days the layout measures, and what the toolbar and range are told of them.
 */
export interface UseMetricNavigationOptions {
  anchor: Date;
  lastDay?: string | undefined;
  onNavigationChange: (navigation: CalendarNavigation) => void;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  timeZone: string;
}

/**
 * How the toolbar steps by the days measured.
 */
export interface UseMetricNavigationResult {
  /**
   * What the toolbar calls: the days, stepped forward or back, and the range that holds today.
   */
  navigation: CalendarNavigation;
}
