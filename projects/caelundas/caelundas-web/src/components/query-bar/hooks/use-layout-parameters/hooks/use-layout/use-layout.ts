import { useCalendarDays } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { useLayoutQuery } from "../use-layout-query/use-layout-query";

import type { UseLayoutResult } from "./use-layout.types";

// 🧩 Hook

/**
 * Writes the changes of the layout and its days, each a new history entry.
 */
export function useLayout(timeZone: string): UseLayoutResult {
  // 🪝 Hooks
  const { onChange: write, value } = useLayoutQuery();
  const { formatCalendarDate, snapLinkDays } = useCalendarDays();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleDateChange: (date) => {
      write({ day: formatCalendarDate(date, timeZone) });
    },
    // A new history entry, so back returns to the layout before; the timeline stays one, at another scale.
    handleDayOpen: (level, day) => {
      write(
        value.layout === "timeline"
          ? { day, scale: level }
          : { day, layout: `calendar-${level}` },
      );
    },
    // Scrolling makes no history entry, and keeps the page where it is.
    handleDayScroll: (day) => {
      write({ day }, true);
    },
    handleLayoutChange: (layout) => {
      write({ layout });
    },
    handleRangeChange: (layout, { from, to, word }) => {
      const days =
        word === undefined ? ([from, to] as const) : ([word] as const);

      write({ dates: snapLinkDays(layout, days) });
    },
  };
}
