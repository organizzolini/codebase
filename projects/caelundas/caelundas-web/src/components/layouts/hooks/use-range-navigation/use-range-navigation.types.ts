import type { DateRangeValue } from "../../../query-bar/components/filter-strip/components/calendar-date-picker/calendar-date-picker.types";
import type { ToolbarNavigation } from "../use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.types";

// 🏷️ Types

/**
 * The measured days, and what the toolbar and range are told.
 */
export interface UseRangeNavigationOptions {
  anchor: Date;
  lastDay?: string | undefined;
  maximumDays?: number | undefined;
  onNavigationChange: (navigation: ToolbarNavigation) => void;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  timeZone: string;
}

/**
 * What range navigation gives.
 */
export interface UseRangeNavigationResult {
  /**
   * What the toolbar calls: the days, stepped forward or back, and the range that holds today.
   */
  navigation: ToolbarNavigation;
}
