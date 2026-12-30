import { createElement, useCallback } from "react";

import { useCalendarDays } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { CalendarAllDay } from "../../../../../../components/calendar-all-day/calendar-all-day";
import { EventOverflowList } from "../../../../../../components/event-overflow-list/event-overflow-list";

import type {
  UseGridSectionsProperties,
  UseGridSectionsResult,
} from "./use-grid-sections.types";

// 🧩 Hook

/**
 * Makes the functions the event calendar draws its all-day row and its "+N more" lists with.
 */
export function useGridSections(
  properties: Readonly<UseGridSectionsProperties>,
): UseGridSectionsResult {
  const {
    allDayMode,
    events,
    getDayMode,
    groupColors,
    onAllDayModeChange,
    onOpenDay,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();

  // 🏗 Setup

  // 💪 Handlers
  // A busy day's "+N more" lists the whole day, as a windowed list, out of
  // every event loaded rather than only the ones its cell left out.
  const renderMoreContent = useCallback(
    (moreProperties: { day: Date }) =>
      createElement(EventOverflowList, {
        day: formatCalendarDate(moreProperties.day, timeZone),
        events,
        timeZone,
      }),
    [events, formatCalendarDate, timeZone],
  );
  const renderAllDaySection = useCallback(
    (section: { days: Date[] }) =>
      createElement(CalendarAllDay, {
        days: section.days,
        getDayMode,
        groupColors,
        mode: allDayMode,
        onModeChange: onAllDayModeChange,
        onOpenDay,
        timeZone,
      }),
    [
      allDayMode,
      getDayMode,
      groupColors,
      onAllDayModeChange,
      onOpenDay,
      timeZone,
    ],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { renderAllDaySection, renderMoreContent };
}
