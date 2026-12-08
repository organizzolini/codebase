// 🏷️ Types

import type {
  CalendarDatePickerBinding,
  CalendarNavigation,
} from "../../../../page/calendar-navigation-group/calendar-navigation-group.types";

/**
 * The days the layout shows: how they move and what the range button opens.
 */
export interface FilterDateRange {
  navigation: CalendarNavigation;
  /**
   * What the range button opens to pick the days; it opens nothing when absent.
   */
  picker?: Omit<CalendarDatePickerBinding, "onOpenChange" | "open"> | undefined;
}
