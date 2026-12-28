import type {
  AllDayColumn,
  AllDayMode,
  AllWeekRow,
} from "../../calendar-all-day.types";

// 🏷️ Types

/**
 * The day row's state, and the places each row draws.
 */
export interface UseAllDayModesProperties {
  columns: readonly AllDayColumn[];
  /** The day row's state, which the link keeps. */
  mode: AllDayMode;
  onModeChange: (mode: AllDayMode) => void;
  /** The All week row; null when there is none. */
  week: AllWeekRow | null;
}

/**
 * What all-day modes gives.
 */
export interface UseAllDayModesResult {
  changeDaysMode: (next: AllDayMode) => void;
  changeWeekMode: (next: AllDayMode) => void;
  /** Sets both rows to one state. */
  setAll: (next: AllDayMode) => void;
  weekMode: AllDayMode;
}
