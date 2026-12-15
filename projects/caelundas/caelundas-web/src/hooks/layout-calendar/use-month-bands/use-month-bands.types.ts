import type { AllDayMode } from "../../../components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day.types";

// 🏷️ Types

/**
 * What the month's bars take their state from.
 */
export interface UseMonthBandsResult {
  /**
   * A bar's state: its own, else the one set for all, else the one it starts in.
   */
  getBarMode: (barKey: string) => AllDayMode;
  /**
   * Sets every bar and its groups, dropping each bar's own state.
   */
  setAll: (next: AllDayMode) => void;
  /**
   * Gives a bar the function that sets its own state.
   */
  setBarMode: (barKey: string) => (next: AllDayMode) => void;
}
