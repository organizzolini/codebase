import { snapDates } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useCalendarDays } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { layoutNameSchema } from "../../layout-names.constants";
import { useLayoutQuery } from "../use-layout-query/use-layout-query";

import type { UseLayoutResult } from "./use-layout.types";

// 🧩 Hook

/**
 * Writes the changes of the layout and its days, each a new history entry.
 */
export function useLayout(timeZone: string): UseLayoutResult {
  // 🪝 Hooks
  const { onChange: write } = useLayoutQuery();
  const { formatCalendarDate } = useCalendarDays();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleDateChange: (date) => {
      write({
        day: formatCalendarDate(date, timeZone),
        page: undefined,
      });
    },
    // A new history entry, so back returns to the layout above; everything else in the link stays.
    handleDayOpen: (level, day) => {
      const opened = layoutNameSchema.safeParse(`calendar-${level}`);

      if (opened.success) {
        write({ day, layout: opened.data, page: undefined });
      }
    },
    handleLayoutChange: (layout) => {
      write({ layout, page: undefined });
    },
    handleRangeChange: (layout, { from, to }) => {
      write({ dates: snapDates(layout, [from, to]), page: undefined });
    },
  };
}
