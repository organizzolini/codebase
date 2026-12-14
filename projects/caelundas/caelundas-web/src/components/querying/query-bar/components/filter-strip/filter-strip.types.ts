// 🏷️ Types

import type { ToolbarNavigation } from "../../../../../hooks/layouts/use-toolbar-navigation/use-toolbar-navigation.types";
import type { CalendarDatePickerBinding } from "../../../../page/calendar-date-picker/calendar-date-picker.types";

/**
 * How the days move and what the range button opens.
 */
export interface FilterDateRange {
  navigation: ToolbarNavigation;
  /**
   * What the range button opens to pick the days; it opens nothing when absent.
   */
  picker?: CalendarDatePickerBinding | undefined;
}
