// 🏷️ Types

import type { DatePickerBinding } from "./components/date-picker/date-picker.types";

/**
 * Moves the days shown and titles them.
 */
export interface DateRangeNavigation {
  /**
   * Whether the days shown include today.
   */
  isToday?: boolean;
  next: () => void;
  prev: () => void;
  title: string;
  today: () => void;
}

/**
 * How the days move and what the range button opens.
 */
export interface FilterDateRange {
  navigation: DateRangeNavigation;
  /**
   * What the range button opens to pick the days; it opens nothing when absent.
   */
  picker?: DatePickerBinding | undefined;
}
