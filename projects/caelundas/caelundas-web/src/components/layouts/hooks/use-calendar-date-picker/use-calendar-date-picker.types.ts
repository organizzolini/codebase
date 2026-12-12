import type {
  DatePickerMode,
  DateRangeValue,
  DateSearch,
  GridMode,
  PeriodCell,
} from "../../../query-bar/components/filter-strip/components/filter-facet-date-range/components/calendar-date-picker/calendar-date-picker.types";
import type {
  LayoutName,
  TimelineScale,
} from "../use-layout-parameters/layout-names.types";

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
   * A week as a compact range, such as `Nov 22 – 28`.
   */
  formatWeekLabel: (range: DateRangeValue) => string;
  /**
   * The cursor a grid opens at for a range.
   */
  getGridCursor: (mode: GridMode, range: DateRangeValue) => number;
  /**
   * What a layout showing one unit says of a longer span.
   */
  getLayoutHint: (
    layout: LayoutName,
    mode: DatePickerMode,
  ) => string | undefined;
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
   * The days a layout shows now, which the picker opens on.
   */
  getPickerRange: (
    layout: LayoutName,
    anchor: Date,
    options: Readonly<{
      lastDay?: string | undefined;
      scale?: TimelineScale | undefined;
    }>,
  ) => DateRangeValue;
  /**
   * The finest mode whose span a range is, the day mode when it is none.
   */
  getRangeMode: (range: DateRangeValue) => DatePickerMode;
  /**
   * Whether a mode picks by a grid of cells, not days.
   */
  isGridMode: (mode: DatePickerMode) => mode is GridMode;
  /**
   * The modes a layout can show: none finer than its unit.
   */
  listOfferedModes: (layout: LayoutName) => DatePickerMode[];
  /**
   * The cells of the month, half-year or year grid at a cursor.
   */
  listPeriodCells: (mode: GridMode, cursor: number) => PeriodCell[];
  /**
   * The weeks that touch the month a cursor opens.
   */
  listWeekCells: (cursor: string) => PeriodCell[];
  /**
   * The mode a layout keeps: the one asked for, or the smallest.
   */
  resolveMode: (mode: DatePickerMode, layout: LayoutName) => DatePickerMode;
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
   * The link's window for a range in a layout.
   */
  toDateSearch: (layout: LayoutName, range: DateRangeValue) => DateSearch;
  /**
   * A `YYYY-MM-DD` day as the picker draws it, at local midnight.
   */
  toLocalDate: (day: string) => Date;
  /**
   * The `YYYY-MM-DD` day of a date the picker handed back.
   */
  toLocalDay: (date: Date) => string;
}
