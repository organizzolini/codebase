import { useCallback, useMemo, useRef as useReference, useState } from "react";

import { getLayoutDays } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useCalendarDays } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";

import type { LayoutDaysOptions } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.types";
import type { LayoutName } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type {
  UseToolbarNavigationProperties,
  UseToolbarNavigationResult,
} from "./use-toolbar-navigation.types";
import type { DateRangeNavigation } from "@codebase/presentation";

// 🧩 Hook

/**
 * Holds the toolbar's navigation in one place above every layout, so switching layouts keeps the focus on its layout selector.
 */
export function useToolbarNavigation(
  properties: Readonly<UseToolbarNavigationProperties>,
): UseToolbarNavigationResult {
  const { anchor, lastDay, layout, scale, timeZone } = properties;

  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();
  const [title, setTitle] = useState("");
  const latest = useReference<DateRangeNavigation | null>(null);

  // 🏗 Setup
  // Whether a day, as `YYYY-MM-DD`, is among those a layout shows around the day it opens on.
  const isDayShown = useCallback(
    (
      day: string,
      shown: Readonly<{
        anchor: Date;
        layout: LayoutName;
        options?: LayoutDaysOptions;
      }>,
    ): boolean => {
      const { visible } = getLayoutDays(
        shown.layout,
        shown.anchor,
        shown.options,
      );

      // The days are UTC midnights standing for calendar days, so their ISO dates
      // are the days the layout shows.
      return (
        day >= visible.start.toISOString().slice(0, 10) &&
        day <= new Date(visible.end.getTime() - 1).toISOString().slice(0, 10)
      );
    },
    [],
  );

  // Read here and not inside the memo, which would add a frame to the
  // call stack of every render.
  const isToday = isDayShown(formatCalendarDate(new Date(), timeZone), {
    anchor,
    layout,
    options: { lastDay, scale },
  });
  const navigation = useMemo<DateRangeNavigation>(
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
    (reported: DateRangeNavigation) => {
      latest.current = reported;
      setTitle(reported.title);
    },
    [latest],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { handleNavigationChange, navigation };
}
