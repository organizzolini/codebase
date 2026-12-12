import { useEffect, useMemo } from "react";

import { useCalendarDays } from "../../query-data/use-calendar-days/use-calendar-days";

import type {
  UseTableNavigationOptions,
  UseTableNavigationResult,
} from "./use-table-navigation.types";

// 🧩 Hook

/**
 * Tells the toolbar how to step by the days the layout lists, each time they change.
 */
export function useTableNavigation(
  options: Readonly<UseTableNavigationOptions>,
): UseTableNavigationResult {
  const { anchor, lastDay, onNavigationChange, onRangeChange, timeZone } =
    options;

  // 🪝 Hooks
  const { formatCalendarDate, getRangeDates, shiftDayRange, toTodayRange } =
    useCalendarDays();
  const navigation = useMemo(() => {
    const { first, last } = getRangeDates(anchor, lastDay);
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
    onRangeChange,
    shiftDayRange,
    timeZone,
    toTodayRange,
  ]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    onNavigationChange(navigation);
  }, [navigation, onNavigationChange]);

  // 🎁 Result
  return { navigation };
}
