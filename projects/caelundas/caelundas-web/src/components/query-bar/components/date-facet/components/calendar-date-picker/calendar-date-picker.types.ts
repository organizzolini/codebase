// 🏷️ Types

/**
 * What the date range's picker takes.
 */
export interface CalendarDatePickerBinding {
  onApply: (range: DateRangeValue) => void;
  range: DateRangeValue;
  /**
   * The smallest period offered, which a click on a day then picks alone.
   */
  smallest?: DatePickerMode | undefined;
  timeZone: string;
}

/**
 * How a click picks: a day, or a whole week to year.
 */
export type DatePickerMode = "day" | "month" | "week" | "year";

/**
 * A span of calendar days, both ends included, as `YYYY-MM-DD`.
 */
export interface DateRangeValue {
  from: string;
  to: string;
}

/**
 * The modes that pick from a grid of cells.
 */
export type GridMode = Exclude<DatePickerMode, "day" | "week">;

/**
 * One cell of the month or year grid.
 */
export interface PeriodCell {
  label: string;
  range: DateRangeValue;
}
