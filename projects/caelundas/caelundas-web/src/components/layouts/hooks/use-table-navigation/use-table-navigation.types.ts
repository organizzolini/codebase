import type { DateRangeValue } from "../../../query-bar/components/filter-strip/components/calendar-date-picker/calendar-date-picker.types";
import type { CalendarNavigation } from "../use-calendar-navigation/use-calendar-navigation.types";

// 🏷️ Types

/**
 * The measured days, and what the toolbar and range are told.
 */
export interface UseTableNavigationOptions {
  anchor: Date;
  lastDay?: string | undefined;
  onNavigationChange: (navigation: CalendarNavigation) => void;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  timeZone: string;
}

/**
 * How the toolbar steps by the days measured.
 */
export interface UseTableNavigationResult {
  /**
   * What the toolbar calls: the days, stepped forward or back, and the range that holds today.
   */
  navigation: CalendarNavigation;
}
