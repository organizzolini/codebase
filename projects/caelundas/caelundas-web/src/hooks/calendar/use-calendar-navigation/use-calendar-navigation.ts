import { useCallback, useMemo, useRef as useReference, useState } from "react";

import { formatCalendarDate } from "../../../components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities";
import { useDayShown } from "../use-day-shown/use-day-shown";

import type { CalendarNavigation } from "../../../components/calendar-controls/calendar-navigation-group/calendar-navigation-group.types";
import type {
  UseCalendarNavigationProperties,
  UseCalendarNavigationResult,
} from "./use-calendar-navigation.types";

// 🧩 Hook

/**
 * Holds the toolbar's navigation in one place above every view, so switching views keeps the focus on its view selector.
 */
export function useCalendarNavigation(
  properties: Readonly<UseCalendarNavigationProperties>,
): UseCalendarNavigationResult {
  const { agendaDays, anchor, scale, timeZone, view } = properties;

  // 🪝 Hooks
  const { isDayShown } = useDayShown();
  const [title, setTitle] = useState("");
  const latest = useReference<CalendarNavigation | null>(null);

  // 🏗 Setup
  // Read here and not inside the memo, which would add a frame to the
  // call stack of every render.
  const isToday = isDayShown(formatCalendarDate(new Date(), timeZone), {
    anchor,
    options: { agendaDays, scale },
    view,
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
