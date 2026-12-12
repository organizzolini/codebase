// 🏷️ Types

import type { CalendarNavigation } from "../../../layouts/hooks/use-calendar-navigation/use-calendar-navigation.types";
import type { CalendarDatePickerBinding } from "./components/filter-facet-date-range/components/calendar-date-picker/calendar-date-picker.types";

/**
 * How the days move and what the range button opens.
 */
export interface FilterDateRange {
  navigation: CalendarNavigation;
  /**
   * What the range button opens to pick the days; it opens nothing when absent.
   */
  picker?: CalendarDatePickerBinding | undefined;
}
