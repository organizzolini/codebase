import type { DayLevelItem } from "../../../components/calendar/events-calendar/components/calendar-day-link/calendar-day-link.types";
import type { DayLevel } from "../../../components/layouts/month/month.types";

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
