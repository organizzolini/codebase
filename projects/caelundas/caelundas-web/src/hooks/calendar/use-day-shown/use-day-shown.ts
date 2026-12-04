import { useMemo } from "react";

import { getViewWindows } from "../../../components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities";

import type { CalendarViewName } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { ViewWindowOptions } from "../../../components/calendar-display/events-calendar/components/calendar-window/calendar-window.types";
import type { UseDayShownResult } from "./use-day-shown.types";

// 🧩 Hook

/**
 * Tells whether a day is among those a view shows.
 */
export function useDayShown(): UseDayShownResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const isDayShown = (
      day: string,
      shown: Readonly<{
        anchor: Date;
        options?: ViewWindowOptions;
        view: CalendarViewName;
      }>,
    ): boolean => {
      const { visible } = getViewWindows(
        shown.view,
        shown.anchor,
        shown.options,
      );

      // The days are UTC midnights standing for calendar days, so their ISO dates
      // are the days the view shows.
      return (
        day >= visible.start.toISOString().slice(0, 10) &&
        day <= new Date(visible.end.getTime() - 1).toISOString().slice(0, 10)
      );
    };

    return { isDayShown };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
