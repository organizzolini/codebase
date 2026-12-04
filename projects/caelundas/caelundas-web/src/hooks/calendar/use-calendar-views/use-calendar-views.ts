import { useMemo } from "react";

import type {
  CalendarViewName,
  GridViewName,
} from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { UseCalendarViewsResult } from "./use-calendar-views.types";
import type { CalendarView } from "@codebase/presentation";

// 🧩 Hook

/**
 * Picks the view to show and the calendar's view for one.
 */
export function useCalendarViews(): UseCalendarViewsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const getDefaultCalendarView = (isWide: boolean): CalendarViewName => {
      return isWide ? "month" : "table";
    };
    const toEventCalendarView = (view: GridViewName): CalendarView => {
      return view;
    };

    return { getDefaultCalendarView, toEventCalendarView };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
