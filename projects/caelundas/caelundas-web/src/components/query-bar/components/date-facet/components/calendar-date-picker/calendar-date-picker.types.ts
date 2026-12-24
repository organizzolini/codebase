import type { LayoutName } from "../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";

// 🏷️ Types

/**
 * What the date range's picker takes.
 */
export interface CalendarDatePickerBinding {
  /**
   * The layout shown, which limits the modes offered.
   */
  layout?: LayoutName | undefined;
  onApply: (range: DateRangeValue) => void;
  range: DateRangeValue;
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
