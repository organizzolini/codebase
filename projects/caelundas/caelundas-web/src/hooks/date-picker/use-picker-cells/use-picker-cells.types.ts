import type {
  DateRangeValue,
  GridMode,
  PeriodCell,
} from "../../../components/calendar-controls/calendar-date-picker/calendar-date-picker.types";

// 🏷️ Types

/**
 * Lists the cells of the picker's periods and its weeks.
 */
export interface UsePickerCellsResult {
  /**
   * A week as a compact range: `Nov 22 – 28`, or `Nov 29 – Dec 5` across months.
   */
  formatWeekLabel: (range: DateRangeValue) => string;
  /**
   * The cells of the month, quarter, half-year or year grid at a cursor: the year, or the first year of twelve.
   */
  listPeriodCells: (mode: GridMode, cursor: number) => PeriodCell[];
  /**
   * The weeks, Sunday to Saturday, that touch the month a cursor opens: one chip each.
   */
  listWeekCells: (cursor: string) => PeriodCell[];
  // TODO: Declare what the hook returns.
}
