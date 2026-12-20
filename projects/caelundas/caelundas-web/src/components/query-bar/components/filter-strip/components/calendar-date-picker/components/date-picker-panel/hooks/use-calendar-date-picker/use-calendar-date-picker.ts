import { DAY_MILLISECONDS } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.constants";
import {
  addCalendarDays,
  getLayoutDays,
  parseCalendarDate,
} from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useCalendarDays } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { TIMELINE_SCALES } from "../../../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.constants";
import { isMetricLayout } from "../../../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";

import {
  DATE_PICKER_MODES,
  LAYOUT_UNITS,
  MODE_MONTHS,
  MODE_RANKS,
  MONTH_LABELS,
} from "./use-calendar-date-picker.constants";

import type {
  LayoutName,
  TimelineScale,
} from "../../../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type {
  DatePickerMode,
  DateRangeValue,
  DateSearch,
  GridMode,
  PeriodCell,
} from "../../../../calendar-date-picker.types";
import type { UseCalendarDatePickerResult } from "./use-calendar-date-picker.types";

// 🧩 Hook

/**
 * Gives the date picker's periods, grids, labels and links: what a range, a layout and a mode say.
 */
export function useCalendarDatePicker(): UseCalendarDatePickerResult {
  // 🪝 Hooks
  const { isWholeMonth } = useCalendarDays();

  // 🏗 Setup

  // 💪 Handlers

  /**
   * The link's window for a range: the first day and last of a range layout, the timeline's fitting scale, or the first day.
   */
  function toDateSearch(layout: LayoutName, range: DateRangeValue): DateSearch {
    if (layout === "table" || layout === "skyfield" || isMetricLayout(layout)) {
      // A whole month is the range's default, so its link names no end.
      return {
        "layout.date": range.from,
        "layout.end": isWholeMonth(range.from, range.to) ? undefined : range.to,
      };
    }

    if (layout === "timeline") {
      return { "layout.date": range.from, "layout.scale": fitScale(range) };
    }

    return { "layout.date": range.from };
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    countRangeDays,
    formatGridCursor,
    formatMonthCursor,
    formatRange,
    formatWeekLabel,
    getGridCursor,
    getLayoutHint,
    getMonthCursor,
    getPeriod,
    getPickerRange,
    getRangeMode,
    isGridMode,
    listOfferedModes,
    listPeriodCells,
    listWeekCells,
    resolveMode,
    shiftGridCursor,
    shiftMonthCursor,
    toDateSearch,
    toLocalDate,
    toLocalDay,
  };
}

// 🔏 Private Functions

/**
 * How many days a range holds, both ends included.
 */
function countRangeDays(range: DateRangeValue): number {
  return (
    Math.round((toUtc(range.to) - toUtc(range.from)) / DAY_MILLISECONDS) + 1
  );
}

/**
 * What a cell of the grid says: a month's name, a half-year's number, a year.
 */
function describeCell(mode: GridMode, month: number): string {
  if (mode === "month") {
    return MONTH_LABELS[month] ?? "";
  }

  return `H${month / MODE_MONTHS[mode] + 1}`;
}

/**
 * The smallest timeline scale whose span, opened on a range's first day, holds it all.
 */
function fitScale(range: DateRangeValue): TimelineScale {
  const anchor = parseCalendarDate(range.from, new Date());

  for (const scale of TIMELINE_SCALES) {
    const { visible } = getLayoutDays("timeline", anchor, { scale });

    if (visible.end.getTime() > toUtc(range.to)) {
      return scale;
    }
  }

  return "year";
}

/**
 * What the grid's header says of its cursor.
 */
function formatGridCursor(mode: GridMode, cursor: number): string {
  return mode === "year" ? `${cursor} – ${cursor + 11}` : String(cursor);
}

/**
 * What a month cursor's header says: the month and year.
 */
function formatMonthCursor(cursor: string): string {
  const [year = "", month = "1"] = cursor.split("-");

  return `${MONTH_LABELS[Number(month) - 1] ?? ""} ${year}`;
}

/**
 * Reads a range as one day or `from – to`, the form the toolbar's titles take.
 */
function formatRange(range: DateRangeValue): string {
  return range.from === range.to ? range.from : `${range.from} – ${range.to}`;
}

/**
 * A week as a compact range: `Nov 22 – 28`, or `Nov 29 – Dec 5` across months.
 */
function formatWeekLabel(range: DateRangeValue): string {
  const [, fromMonth = "1", fromDate = "1"] = range.from.split("-");
  const [, toMonth = "1", toDate = "1"] = range.to.split("-");
  const from = `${MONTH_LABELS[Number(fromMonth) - 1] ?? ""} ${Number(fromDate)}`;

  if (fromMonth === toMonth) {
    return `${from} – ${Number(toDate)}`;
  }

  return `${from} – ${MONTH_LABELS[Number(toMonth) - 1] ?? ""} ${Number(toDate)}`;
}

/**
 * The cursor a grid opens at for a range: its year, or the first year of the twelve holding it.
 */
function getGridCursor(mode: GridMode, range: DateRangeValue): number {
  const year = Number(range.from.slice(0, 4));

  return mode === "year" ? year - (year % 12) : year;
}

/**
 * What a layout that shows one unit says of a longer span: it opens on the start.
 */
function getLayoutHint(
  layout: LayoutName,
  mode: DatePickerMode,
): string | undefined {
  const unit = LAYOUT_UNITS[layout];

  if (unit === undefined || MODE_RANKS[mode] <= MODE_RANKS[unit]) {
    return undefined;
  }

  return `The ${layout} view shows the ${unit} of the start.`;
}

/**
 * The first of the month a range starts in, where the week grid opens.
 */
function getMonthCursor(range: DateRangeValue): string {
  return `${range.from.slice(0, "YYYY-MM".length)}-01`;
}

/**
 * The days from the first of a span's months to the day before the month after the last.
 */
function getMonthSpan(
  day: string,
  months: number,
  offset: number,
): DateRangeValue {
  const [year = 0, month = 1] = day.split("-").map(Number);
  const index = year * 12 + month - 1;
  const first = index - (index % months) + offset * months;
  const after = first + months;

  return {
    from: toDay(Date.UTC(Math.floor(first / 12), first % 12, 1)),
    to: toDay(Date.UTC(Math.floor(after / 12), after % 12, 0)),
  };
}

/**
 * The span of a mode that holds a day, moved a number of spans along.
 */
function getPeriod(
  mode: DatePickerMode,
  day: string,
  offset = 0,
): DateRangeValue {
  if (mode === "day") {
    const shifted = addCalendarDays(day, offset);

    return { from: shifted, to: shifted };
  }

  if (mode === "week") {
    // Weeks start on Sunday, as the calendar draws them.
    const weekday = new Date(toUtc(day)).getUTCDay();
    const sunday = addCalendarDays(day, offset * 7 - weekday);

    return { from: sunday, to: addCalendarDays(sunday, 6) };
  }

  return getMonthSpan(day, MODE_MONTHS[mode], offset);
}

/**
 * The days a layout shows now, which the picker opens on: the month layout's own month, not its leading and trailing days.
 */
function getPickerRange(
  layout: LayoutName,
  anchor: Date,
  options: Readonly<{
    lastDay?: string | undefined;
    scale?: TimelineScale | undefined;
  }>,
): DateRangeValue {
  const day = toDay(anchor.getTime());

  if (layout === "month") {
    return getPeriod("month", day);
  }

  const { visible } = getLayoutDays(layout, anchor, options);

  return {
    from: toDay(visible.start.getTime()),
    to: toDay(visible.end.getTime() - DAY_MILLISECONDS),
  };
}

/**
 * The finest mode whose span the range is, or the day mode for a range that is none of them.
 */
function getRangeMode(range: DateRangeValue): DatePickerMode {
  for (const { id } of DATE_PICKER_MODES) {
    const span = getPeriod(id, range.from);

    if (span.from === range.from && span.to === range.to) {
      return id;
    }
  }

  return "day";
}

/**
 * Whether a mode picks by a grid of cells rather than by days.
 */
function isGridMode(mode: DatePickerMode): mode is GridMode {
  return mode !== "day" && mode !== "week";
}

/**
 * The modes a layout can show: none finer than the unit it draws.
 */
function listOfferedModes(layout: LayoutName): DatePickerMode[] {
  const minimum = MODE_RANKS[LAYOUT_UNITS[layout] ?? "day"];
  const modes: DatePickerMode[] = [];

  for (const option of DATE_PICKER_MODES) {
    if (MODE_RANKS[option.id] >= minimum) {
      modes.push(option.id);
    }
  }

  return modes;
}

/**
 * The cells of the month, half-year or year grid at a cursor: the year, or the first year of twelve.
 */
function listPeriodCells(mode: GridMode, cursor: number): PeriodCell[] {
  const cells: PeriodCell[] = [];

  if (mode === "year") {
    for (let year = cursor; year < cursor + 12; year += 1) {
      cells.push({
        label: String(year),
        range: getPeriod("year", `${year}-01-01`),
      });
    }

    return cells;
  }

  for (let month = 0; month < 12; month += MODE_MONTHS[mode]) {
    const first = `${cursor}-${String(month + 1).padStart(2, "0")}-01`;

    cells.push({
      label: describeCell(mode, month),
      range: getPeriod(mode, first),
    });
  }

  return cells;
}

/**
 * The weeks, Sunday to Saturday, that touch the month a cursor opens: one pill each.
 */
function listWeekCells(cursor: string): PeriodCell[] {
  const last = getPeriod("month", cursor).to;
  const cells: PeriodCell[] = [];
  let week = getPeriod("week", cursor);

  while (week.from <= last) {
    cells.push({ label: formatWeekLabel(week), range: week });
    week = getPeriod("week", addCalendarDays(week.from, 7));
  }

  return cells;
}

/**
 * The mode a layout keeps: the one asked for, or the smallest it offers.
 */
function resolveMode(mode: DatePickerMode, layout: LayoutName): DatePickerMode {
  const offered = listOfferedModes(layout);

  return offered.includes(mode) ? mode : (offered[0] ?? "day");
}

/**
 * Where the arrows move a grid's cursor: a year, or twelve.
 */
function shiftGridCursor(
  mode: GridMode,
  cursor: number,
  direction: -1 | 1,
): number {
  return cursor + direction * (mode === "year" ? 12 : 1);
}

/**
 * Where the arrows move the week grid's cursor: a month.
 */
function shiftMonthCursor(cursor: string, direction: -1 | 1): string {
  return getPeriod("month", cursor, direction).from;
}

/**
 * A UTC instant as its `YYYY-MM-DD` day.
 */
function toDay(instant: number): string {
  return new Date(instant).toISOString().slice(0, "YYYY-MM-DD".length);
}

/**
 * A `YYYY-MM-DD` day as the picker's calendar draws it, at local midnight.
 */
function toLocalDate(day: string): Date {
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number);

  return new Date(year, month - 1, date);
}

/**
 * The `YYYY-MM-DD` day of a date the picker's calendar handed back.
 */
function toLocalDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * A `YYYY-MM-DD` day as a UTC midnight.
 */
function toUtc(day: string): number {
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number);

  return Date.UTC(year, month - 1, date);
}
