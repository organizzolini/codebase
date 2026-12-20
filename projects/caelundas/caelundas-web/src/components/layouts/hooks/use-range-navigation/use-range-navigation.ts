import { useCallback, useEffect, useMemo } from "react";

import { DAY_MILLISECONDS } from "../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.constants";
import { addCalendarDays } from "../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useCalendarDays } from "../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";

import { useRangeDates } from "./hooks/use-range-dates/use-range-dates";

import type {
  UseRangeNavigationOptions,
  UseRangeNavigationResult,
} from "./use-range-navigation.types";

// 🧩 Hook

/**
 * Tells the toolbar how to step by the days the layout lists, each time they change.
 */
export function useRangeNavigation(
  options: Readonly<UseRangeNavigationOptions>,
): UseRangeNavigationResult {
  const {
    anchor,
    lastDay,
    maximumDays,
    onNavigationChange,
    onRangeChange,
    timeZone,
  } = options;

  // 🪝 Hooks
  const { formatCalendarDate, isWholeMonth } = useCalendarDays();
  const { getRangeDates } = useRangeDates();

  // 🏗 Setup
  // The span a step lands on: the next or previous month, else the same number of days on or back.
  const shiftDayRange = useCallback(
    (
      range: Readonly<{ first: string; last: string }>,
      direction: -1 | 1,
    ): { first: string; last: string } => {
      const { first, last } = range;

      if (isWholeMonth(first, last)) {
        const [year = 0, month = 1] = first.split("-").map(Number);
        const start = new Date(Date.UTC(year, month - 1 + direction, 1));

        return {
          first: start.toISOString().slice(0, 10),
          last: new Date(
            Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0),
          )
            .toISOString()
            .slice(0, 10),
        };
      }

      const count =
        Math.round((Date.parse(last) - Date.parse(first)) / DAY_MILLISECONDS) +
        1;

      return {
        first: addCalendarDays(first, direction * count),
        last: addCalendarDays(last, direction * count),
      };
    },
    [isWholeMonth],
  );

  // The span that holds today: the month of it for a whole month, else the same number of days from today.
  const toTodayRange = useCallback(
    (
      range: Readonly<{ first: string; last: string }>,
      today: string,
    ): { first: string; last: string } => {
      if (isWholeMonth(range.first, range.last)) {
        const [year = 0, month = 1] = today.split("-").map(Number);

        return {
          first: `${String(year)}-${String(month).padStart(2, "0")}-01`,
          last: new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10),
        };
      }

      const count = Math.round(
        (Date.parse(range.last) - Date.parse(range.first)) / DAY_MILLISECONDS,
      );

      return { first: today, last: addCalendarDays(today, count) };
    },
    [isWholeMonth],
  );

  const navigation = useMemo(() => {
    const { first, last } = getRangeDates(anchor, lastDay, maximumDays);
    const apply = (range: { first: string; last: string }): void => {
      onRangeChange?.({ from: range.first, to: range.last });
    };

    return {
      next: () => {
        apply(shiftDayRange({ first, last }, 1));
      },
      prev: () => {
        apply(shiftDayRange({ first, last }, -1));
      },
      title: `${first} – ${last}`,
      today: () => {
        apply(
          toTodayRange(
            { first, last },
            formatCalendarDate(new Date(), timeZone),
          ),
        );
      },
    };
  }, [
    anchor,
    formatCalendarDate,
    getRangeDates,
    lastDay,
    maximumDays,
    onRangeChange,
    shiftDayRange,
    timeZone,
    toTodayRange,
  ]);

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    onNavigationChange(navigation);
  }, [navigation, onNavigationChange]);

  // 🎁 Result
  return { navigation };
}
