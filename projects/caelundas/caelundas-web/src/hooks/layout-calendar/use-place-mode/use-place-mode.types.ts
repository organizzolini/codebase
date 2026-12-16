import type { AllDayMode } from "../../../components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day.types";

// 🏷️ Types

/**
 * A bar's state, and the places it opens.
 */
export interface UsePlaceModeProperties {
  mode: AllDayMode;
  onModeChange: (mode: AllDayMode) => void;
  /**
   * The places whose groups the bar draws, as `toPlace` names them.
   */
  places: readonly string[];
}

/**
 * What place mode gives.
 */
export interface UsePlaceModeResult {
  /**
   * Sets the bar's state, opening or closing all its groups.
   */
  changeMode: (next: AllDayMode) => void;
}
