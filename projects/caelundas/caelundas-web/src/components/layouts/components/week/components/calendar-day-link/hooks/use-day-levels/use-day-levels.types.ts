import type { DayLevel } from "../../../month/month.types";
import type { DayLevelItem } from "../../calendar-day-link.types";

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
