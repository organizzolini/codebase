import type { CalendarNavigation } from "../../../components/calendar-controls/calendar-navigation-group/calendar-navigation-group.types";

// 🏷️ Types

/**
 * The days to step through from the anchor, and who is told how.
 */
export interface UseNavigationSyncOptions {
  anchor: Date;
  dayCount: number;
  onDateChange: (date: Date) => void;
  onNavigationChange: (navigation: CalendarNavigation) => void;
  timeZone: string;
}

/**
 * Tells the toolbar how to step through the days from the anchor, again whenever they change.
 */
export interface UseNavigationSyncResult {
  /**
   * What the toolbar calls: the days a period at a time, stepped forward or back, and today.
   */
  navigation: CalendarNavigation;
  // TODO: Declare what the hook returns.
}
