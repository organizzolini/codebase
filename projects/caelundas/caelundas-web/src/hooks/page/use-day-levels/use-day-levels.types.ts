import type { DayLevel } from "../../../components/layouts/layout-calendar-month/layout-calendar-month.types";
import type { DayLevelItem } from "../../../components/layouts/layouts/components/calendar-day-link/calendar-day-link.types";

// 🏷️ Types

/**
 * What day levels gives.
 */
export interface UseDayLevelsResult {
  /**
   * The menu items of a day shown at a level.
   */
  listDayLevelItems: (current: DayLevel) => DayLevelItem[];
}
