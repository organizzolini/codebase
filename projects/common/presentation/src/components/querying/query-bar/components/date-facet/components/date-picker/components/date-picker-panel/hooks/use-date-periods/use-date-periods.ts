import {
  DATE_PICKER_MODES,
  DAY_MILLISECONDS,
  MODE_MONTHS,
  MODE_RANKS,
  MONTH_LABELS,
} from "../../date-picker-panel.constants";

import type {
  DatePickerMode,
  DateRangeValue,
  GridMode,
  PeriodCell,
} from "../../../../date-picker.types";
import type { UseDatePeriodsResult } from "./use-date-periods.types";

// 🧩 Hook

/**
 * Reads, writes and steps through the days and periods the date picker draws.
 */
export function useDatePeriods(): UseDatePeriodsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    countRangeDays,
    formatGridCursor,
    formatMonthCursor,
    formatRange,
    getGridCursor,
    getMonthCursor,
    getPeriod,
    getRangeMode,
    getSmallestHint,
    getToday,
    listOfferedModes,
    listPeriodCells,
    listWeekCells,
    resolveMode,
    shiftGridCursor,
    shiftMonthCursor,
    toLocalDate,
    toLocalDay,
  };
}

// 🔏 Private Functions

/**
 * How many days a range holds, both ends included.
 */
function countRangeDays(range: DateRangeValue): number {
  // A date alone parses as UTC midnight, so no clock change shortens a day.
  return (
    Math.round(
      (Date.parse(range.to) - Date.parse(range.from)) / DAY_MILLISECONDS,
    ) + 1
  );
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
 * Reads a range as one day or `from – to`, the form range titles take.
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
 * The first of the month a range starts in, where the week grid opens.
 */
function getMonthCursor(range: DateRangeValue): string {
  return `${range.from.slice(0, "YYYY-MM".length)}-01`;
}

/**
 * The span of a mode that holds a day, moved a number of spans along.
 */
function getPeriod(
  mode: DatePickerMode,
  day: string,
  offset = 0,
): DateRangeValue {
  // Computed in one place, as a helper would deepen every call stack here.
  const start = new Date(day);
  const [year, month, date] = [
    start.getUTCFullYear(),
    start.getUTCMonth(),
    start.getUTCDate(),
  ];
  let from: number;
  let to: number;

  if (mode === "day" || mode === "week") {
    const length = mode === "week" ? 7 : 1;
    // Weeks start on Sunday, as the calendar draws them.
    const first =
      (mode === "week" ? date - start.getUTCDay() : date) + offset * length;

    from = Date.UTC(year, month, first);
    to = Date.UTC(year, month, first + length - 1);
  } else {
    const months = MODE_MONTHS[mode];
    const index = year * 12 + month;
    const first = index - (index % months) + offset * months;
    const after = first + months;

    from = Date.UTC(Math.floor(first / 12), first % 12, 1);
    to = Date.UTC(Math.floor(after / 12), after % 12, 0);
  }

  return {
    from: new Date(from).toISOString().slice(0, "YYYY-MM-DD".length),
    to: new Date(to).toISOString().slice(0, "YYYY-MM-DD".length),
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
 * What a longer span than the smallest period says: only its start shows.
 */
function getSmallestHint(
  smallest: DatePickerMode | undefined,
  mode: DatePickerMode,
): string | undefined {
  if (smallest === undefined || MODE_RANKS[mode] <= MODE_RANKS[smallest]) {
    return undefined;
  }

  return `Only the ${smallest} of the start is shown.`;
}

/**
 * Today's `YYYY-MM-DD` day in a zone.
 */
function getToday(timeZone: string): string {
  // Canadian English writes dates in ISO order.
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date());
}

/**
 * The modes offered: none smaller than the smallest period.
 */
function listOfferedModes(smallest?: DatePickerMode): DatePickerMode[] {
  const minimum = MODE_RANKS[smallest ?? "day"];
  const modes: DatePickerMode[] = [];

  for (const option of DATE_PICKER_MODES) {
    if (MODE_RANKS[option.id] >= minimum) {
      modes.push(option.id);
    }
  }

  return modes;
}

/**
 * The cells of the month or year grid at a cursor: the year, or the first year of twelve.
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

  for (let month = 0; month < 12; month += 1) {
    const first = `${cursor}-${String(month + 1).padStart(2, "0")}-01`;

    cells.push({
      label: MONTH_LABELS[month] ?? "",
      range: getPeriod("month", first),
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
    week = getPeriod("week", week.from, 1);
  }

  return cells;
}

/**
 * The mode kept: the one asked for, or the smallest offered.
 */
function resolveMode(
  mode: DatePickerMode,
  smallest?: DatePickerMode,
): DatePickerMode {
  const offered = listOfferedModes(smallest);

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
