import { useCallback, useMemo, useRef as useReference, useState } from "react";

import {
  formatCalendarDate,
  isDayShown,
} from "../../components/calendar-page/events-calendar/components/calendar-window/calendar-window.utilities";

import type { CalendarNavigation } from "../../components/calendar-controls/calendar-navigation-group/calendar-navigation-group.types";
import type {
  UseCalendarNavigationProperties,
  UseCalendarNavigationResult,
} from "./use-calendar-navigation.types";

// 🧩 Hook

/**
 * Holds the toolbar's navigation in one place above every layout, so switching layouts keeps the focus on its layout selector.
 */
export function useCalendarNavigation(
  properties: Readonly<UseCalendarNavigationProperties>,
): UseCalendarNavigationResult {
  const { agendaDays, anchor, layout, scale, timeZone } = properties;

  // 🪝 Hooks
  const [title, setTitle] = useState("");
  const latest = useReference<CalendarNavigation | null>(null);

  // 🏗 Setup
  // Read here and not inside the memo, which would add a frame to the
  // call stack of every render.
  const isToday = isDayShown(formatCalendarDate(new Date(), timeZone), {
    anchor,
    layout,
    options: { agendaDays, scale },
  });
  const navigation = useMemo<CalendarNavigation>(
    () => ({
      isToday,
      next: () => {
        latest.current?.next();
      },
      prev: () => {
        latest.current?.prev();
      },
      title,
      today: () => {
        latest.current?.today();
      },
    }),
    [isToday, latest, title],
  );

  // 💪 Handlers
  const handleNavigationChange = useCallback(
    (reported: CalendarNavigation) => {
      latest.current = reported;
      setTitle(reported.title);
    },
    [latest],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { handleNavigationChange, navigation };
}
