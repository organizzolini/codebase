import type { DayLevelItem } from "../../../components/calendar-display/events-calendar/components/calendar-day-link/calendar-day-link.types";
import type { DayLevel } from "../../../components/calendar-display/events-calendar/components/calendar-month/calendar-month.types";

// 🏷️ Types

/**
 * Lists the menu items a day can be shown at.
 */
export interface UseDayLevelsResult {
  /**
   * The menu items of a day shown at a level: every level, the current one marked.
   */
  listDayLevelItems: (current: DayLevel) => DayLevelItem[];
  // TODO: Declare what the hook returns.
}
