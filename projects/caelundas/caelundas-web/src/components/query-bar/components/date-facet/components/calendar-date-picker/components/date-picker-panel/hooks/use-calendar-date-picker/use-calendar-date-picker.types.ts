import type {
  DatePickerMode,
  DateRangeValue,
  GridMode,
  PeriodCell,
} from "../../../../calendar-date-picker.types";

// 🏷️ Types

/**
 * What the date picker reads of a range and mode.
 */
export interface UseCalendarDatePickerResult {
  /**
   * How many days a range holds, both ends included.
   */
  countRangeDays: (range: DateRangeValue) => number;
  /**
   * What the grid's header says of its cursor.
   */
  formatGridCursor: (mode: GridMode, cursor: number) => string;
  /**
   * What a month cursor's header says: the month and year.
   */
  formatMonthCursor: (cursor: string) => string;
  /**
   * Reads a range as one day or `from – to`.
   */
  formatRange: (range: DateRangeValue) => string;
  /**
   * The cursor a grid opens at for a range.
   */
  getGridCursor: (mode: GridMode, range: DateRangeValue) => number;
  /**
   * The first of the month a range starts in.
   */
  getMonthCursor: (range: DateRangeValue) => string;
  /**
   * The span of a mode holding a day, moved some spans along.
   */
  getPeriod: (
    mode: DatePickerMode,
    day: string,
    offset?: number,
  ) => DateRangeValue;
  /**
   * The finest mode whose span a range is, the day mode when it is none.
   */
  getRangeMode: (range: DateRangeValue) => DatePickerMode;
  /**
   * What a span longer than the smallest period says.
   */
  getSmallestHint: (
    smallest: DatePickerMode | undefined,
    mode: DatePickerMode,
  ) => string | undefined;
  /**
   * Today's `YYYY-MM-DD` day in a zone.
   */
  getToday: (timeZone: string) => string;
  /**
   * The modes offered: none smaller than the smallest.
   */
  listOfferedModes: (smallest?: DatePickerMode) => DatePickerMode[];
  /**
   * The cells of the month or year grid at a cursor.
   */
  listPeriodCells: (mode: GridMode, cursor: number) => PeriodCell[];
  /**
   * The weeks that touch the month a cursor opens.
   */
  listWeekCells: (cursor: string) => PeriodCell[];
  /**
   * The mode kept: the one asked for, or the smallest.
   */
  resolveMode: (
    mode: DatePickerMode,
    smallest?: DatePickerMode,
  ) => DatePickerMode;
  /**
   * Where the arrows move a grid's cursor.
   */
  shiftGridCursor: (
    mode: GridMode,
    cursor: number,
    direction: -1 | 1,
  ) => number;
  /**
   * Where the arrows move the week grid's cursor.
   */
  shiftMonthCursor: (cursor: string, direction: -1 | 1) => string;
  /**
   * A `YYYY-MM-DD` day as the picker draws it, at local midnight.
   */
  toLocalDate: (day: string) => Date;
  /**
   * The `YYYY-MM-DD` day of a date the picker handed back.
   */
  toLocalDay: (date: Date) => string;
}
