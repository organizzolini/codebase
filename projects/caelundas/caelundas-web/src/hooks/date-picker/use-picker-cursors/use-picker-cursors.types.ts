import type {
  DateRangeValue,
  GridMode,
} from "../../../components/calendar-controls/calendar-date-picker/calendar-date-picker.types";

// 🏷️ Types

/**
 * Moves the picker's grid and month cursors, and writes them as text.
 */
export interface UsePickerCursorsResult {
  /**
   * What the grid's header says of its cursor.
   */
  formatGridCursor: (mode: GridMode, cursor: number) => string;
  /**
   * What a month cursor's header says: the month and year.
   */
  formatMonthCursor: (cursor: string) => string;
  /**
   * The cursor a grid opens at for a range: its year, or the first year of the twelve holding it.
   */
  getGridCursor: (mode: GridMode, range: DateRangeValue) => number;
  /**
   * The first of the month a range starts in, where the week grid opens.
   */
  getMonthCursor: (range: DateRangeValue) => string;
  /**
   * Where the arrows move a grid's cursor: a year, or twelve.
   */
  shiftGridCursor: (
    mode: GridMode,
    cursor: number,
    direction: -1 | 1,
  ) => number;
  /**
   * Where the arrows move the week grid's cursor: a month.
   */
  shiftMonthCursor: (cursor: string, direction: -1 | 1) => string;
  // TODO: Declare what the hook returns.
}
