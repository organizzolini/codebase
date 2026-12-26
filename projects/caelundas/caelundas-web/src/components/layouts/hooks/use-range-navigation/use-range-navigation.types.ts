import type {
  DateRangeNavigation,
  DateRangeValue,
} from "@codebase/presentation";

// 🏷️ Types

/**
 * The measured days, and what the toolbar and range are told.
 */
export interface UseRangeNavigationOptions {
  anchor: Date;
  lastDay?: string | undefined;
  maximumDays?: number | undefined;
  onNavigationChange: (navigation: DateRangeNavigation) => void;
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
  navigation: DateRangeNavigation;
}
