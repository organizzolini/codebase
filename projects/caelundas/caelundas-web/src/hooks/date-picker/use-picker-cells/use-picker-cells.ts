import { useMemo } from "react";

import {
  MODE_MONTHS,
  MONTH_LABELS,
} from "../../../components/calendar-controls/calendar-date-picker/calendar-date-picker.constants";
import { getPeriod } from "../../../components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities";
import { addCalendarDays } from "../../../components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities";

import type {
  DateRangeValue,
  GridMode,
  PeriodCell,
} from "../../../components/calendar-controls/calendar-date-picker/calendar-date-picker.types";
import type { UsePickerCellsResult } from "./use-picker-cells.types";

// 🧩 Hook

/**
 * Lists the cells of the picker's periods and its weeks.
 */
export function usePickerCells(): UsePickerCellsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * What a cell of the grid says: a month's name, a quarter or half-year's number, a year.
     */
    const describeCell = (mode: GridMode, month: number): string => {
      if (mode === "month") {
        return MONTH_LABELS[month] ?? "";
      }

      return `${mode === "quarter" ? "Q" : "H"}${month / MODE_MONTHS[mode] + 1}`;
    };
    /**
     * The cells of the month, quarter, half-year or year grid at a cursor: the year, or the first year of twelve.
     */
    const listPeriodCells = (mode: GridMode, cursor: number): PeriodCell[] => {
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
    };
    /**
     * A week as a compact range: `Nov 22 – 28`, or `Nov 29 – Dec 5` across months.
     */
    const formatWeekLabel = (range: DateRangeValue): string => {
      const [, fromMonth = "1", fromDate = "1"] = range.from.split("-");
      const [, toMonth = "1", toDate = "1"] = range.to.split("-");
      const from = `${MONTH_LABELS[Number(fromMonth) - 1] ?? ""} ${Number(fromDate)}`;

      if (fromMonth === toMonth) {
        return `${from} – ${Number(toDate)}`;
      }

      return `${from} – ${MONTH_LABELS[Number(toMonth) - 1] ?? ""} ${Number(toDate)}`;
    };
    /**
     * The weeks, Sunday to Saturday, that touch the month a cursor opens: one chip each.
     */
    const listWeekCells = (cursor: string): PeriodCell[] => {
      const last = getPeriod("month", cursor).to;
      const cells: PeriodCell[] = [];
      let week = getPeriod("week", cursor);

      while (week.from <= last) {
        cells.push({ label: formatWeekLabel(week), range: week });
        week = getPeriod("week", addCalendarDays(week.from, 7));
      }

      return cells;
    };

    return { formatWeekLabel, listPeriodCells, listWeekCells };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
