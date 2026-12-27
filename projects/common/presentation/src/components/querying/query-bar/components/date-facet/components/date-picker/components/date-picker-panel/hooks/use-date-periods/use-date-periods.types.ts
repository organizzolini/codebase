import type {
  DatePickerMode,
  DateRangeValue,
  GridMode,
  PeriodCell,
} from "../../../../date-picker.types";

// 🏷️ Types

/** The date picker's readings of days and periods. */
export interface UseDatePeriodsResult {
  countRangeDays: (range: DateRangeValue) => number;
  formatGridCursor: (mode: GridMode, cursor: number) => string;
  formatMonthCursor: (cursor: string) => string;
  formatRange: (range: DateRangeValue) => string;
  getGridCursor: (mode: GridMode, range: DateRangeValue) => number;
  getMonthCursor: (range: DateRangeValue) => string;
  getPeriod: (
    mode: DatePickerMode,
    day: string,
    offset?: number,
  ) => DateRangeValue;
  getRangeMode: (range: DateRangeValue) => DatePickerMode;
  getSmallestHint: (
    smallest: DatePickerMode | undefined,
    mode: DatePickerMode,
  ) => string | undefined;
  getToday: (timeZone: string) => string;
  listOfferedModes: (smallest?: DatePickerMode) => DatePickerMode[];
  listPeriodCells: (mode: GridMode, cursor: number) => PeriodCell[];
  listWeekCells: (cursor: string) => PeriodCell[];
  resolveMode: (
    mode: DatePickerMode,
    smallest?: DatePickerMode,
  ) => DatePickerMode;
  shiftGridCursor: (
    mode: GridMode,
    cursor: number,
    direction: -1 | 1,
  ) => number;
  shiftMonthCursor: (cursor: string, direction: -1 | 1) => string;
  toLocalDate: (day: string) => Date;
  toLocalDay: (date: Date) => string;
}
