import { useCallback } from "react";

import { OFFSET_FORMATS } from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.constants";
import { formatCalendarDate } from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";

import type { UseCalendarDaysResult } from "./use-calendar-days.types";

// 🧩 Hook

/**
 * Writes zoned midnights and tells a whole month.
 */
export function useCalendarDays(): UseCalendarDaysResult {
  // 🪝 Hooks

  // 🏗 Setup
  // How many milliseconds the zone's clock is ahead of UTC at an instant.
  const getZoneOffset = useCallback((at: number, timeZone: string): number => {
    let format = OFFSET_FORMATS.get(timeZone);

    if (format === undefined) {
      // Swedish writes `YYYY-MM-DD HH:mm:ss`, which reads back as a UTC instant.
      format = new Intl.DateTimeFormat("sv-SE", {
        dateStyle: "short",
        timeStyle: "medium",
        timeZone,
      });
      OFFSET_FORMATS.set(timeZone, format);
    }

    const clock = Date.parse(`${format.format(at).replace(" ", "T")}Z`);

    return clock - Math.floor(at / 1000) * 1000;
  }, []);
  // The instant a `YYYY-MM-DD` day begins in a zone, which is its own midnight and not UTC's.
  const getZonedMidnight = useCallback(
    (day: string, timeZone: string): Date => {
      const [year = 0, month = 1, date = 1] = day.split("-").map(Number);
      const wall = Date.UTC(year, month - 1, date);
      // The offset is read at the guess, then again at the instant it gives, which settles a day whose offset changes.
      const guess = wall - getZoneOffset(wall, timeZone);

      return new Date(wall - getZoneOffset(guess, timeZone));
    },
    [getZoneOffset],
  );
  // Whether a span of days, as `YYYY-MM-DD`, is one whole calendar month.
  const isWholeMonth = useCallback((first: string, last: string): boolean => {
    const [year = 0, month = 1, date = 1] = first.split("-").map(Number);

    return (
      date === 1 &&
      last === new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10)
    );
  }, []);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    formatCalendarDate,
    getZonedMidnight,
    isWholeMonth,
  };
}
