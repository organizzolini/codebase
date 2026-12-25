// 🏷️ Types

import type { RELATIVE_PERIODS } from "./date-picker.constants";

/**
 * What the date range's picker takes.
 */
export interface DatePickerBinding {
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
  /**
   * The current period the span was picked as, which a link can keep.
   */
  word?: RelativePeriod | undefined;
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

/**
 * A current period by name, resolved against the reader's day.
 */
export type RelativePeriod = (typeof RELATIVE_PERIODS)[number];
