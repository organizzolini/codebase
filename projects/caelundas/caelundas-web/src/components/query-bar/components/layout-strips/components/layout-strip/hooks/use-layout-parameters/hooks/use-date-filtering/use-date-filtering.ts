import { useCalendarDays } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { useLayoutQuery } from "../use-layout-query/use-layout-query";

import type { LayoutQueryChange } from "../use-layout-query/use-layout-query.types";
import type { UseDateFilteringResult } from "./use-date-filtering.types";

// 🧩 Hook

/**
 * Writes the day the layout shows, the required date filter, pushing a history entry.
 */
export function useDateFiltering(timeZone: string): UseDateFilteringResult {
  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();
  const { onChange: write } = useLayoutQuery();

  // 🏗 Setup

  // 💪 Handlers

  /**
   * The link change for a new day, read in the data's zone; a new day is a new list, so its pages start over.
   */
  function toDateChange(date: Date, zone: string): LayoutQueryChange {
    return {
      "layout.date": formatCalendarDate(date, zone),
      page: undefined,
    };
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleDateChange: (date) => {
      write(toDateChange(date, timeZone));
    },
  };
}

// 🔏 Private Functions
