import { useMemo } from "react";

import { MONTH_LABELS } from "../../../components/calendar-controls/calendar-date-picker/calendar-date-picker.constants";
import { getPeriod } from "../../../components/calendar-controls/calendar-date-picker/calendar-date-picker.utilities";

import type {
  DateRangeValue,
  GridMode,
} from "../../../components/calendar-controls/calendar-date-picker/calendar-date-picker.types";
import type { UsePickerCursorsResult } from "./use-picker-cursors.types";

// 🧩 Hook

/**
 * Moves the picker's grid and month cursors, and writes them as text.
 */
export function usePickerCursors(): UsePickerCursorsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The cursor a grid opens at for a range: its year, or the first year of the twelve holding it.
     */
    const getGridCursor = (mode: GridMode, range: DateRangeValue): number => {
      const year = Number(range.from.slice(0, 4));

      return mode === "year" ? year - (year % 12) : year;
    };
    /**
     * What the grid's header says of its cursor.
     */
    const formatGridCursor = (mode: GridMode, cursor: number): string => {
      return mode === "year" ? `${cursor} – ${cursor + 11}` : String(cursor);
    };
    /**
     * Where the arrows move a grid's cursor: a year, or twelve.
     */
    const shiftGridCursor = (
      mode: GridMode,
      cursor: number,
      direction: -1 | 1,
    ): number => {
      return cursor + direction * (mode === "year" ? 12 : 1);
    };
    /**
     * The first of the month a range starts in, where the week grid opens.
     */
    const getMonthCursor = (range: DateRangeValue): string => {
      return `${range.from.slice(0, "YYYY-MM".length)}-01`;
    };
    /**
     * What a month cursor's header says: the month and year.
     */
    const formatMonthCursor = (cursor: string): string => {
      const [year = "", month = "1"] = cursor.split("-");

      return `${MONTH_LABELS[Number(month) - 1] ?? ""} ${year}`;
    };
    /**
     * Where the arrows move the week grid's cursor: a month.
     */
    const shiftMonthCursor = (cursor: string, direction: -1 | 1): string => {
      return getPeriod("month", cursor, direction).from;
    };

    return {
      formatGridCursor,
      formatMonthCursor,
      getGridCursor,
      getMonthCursor,
      shiftGridCursor,
      shiftMonthCursor,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
