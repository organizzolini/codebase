import { createElement, useCallback } from "react";

import { useCalendarDays } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { CalendarAllDay } from "../../../../../../components/calendar-all-day/calendar-all-day";
import { CalendarDayHeading } from "../../../../../../components/calendar-all-day/components/calendar-day-heading/calendar-day-heading";
import { EventOverflowList } from "../../../../../../components/event-overflow-list/event-overflow-list";

import type {
  UseGridSectionsProperties,
  UseGridSectionsResult,
} from "./use-grid-sections.types";

// 🧩 Hook

/**
 * Makes the functions the event calendar draws its all-day row, its day headings and its "+N more" lists with.
 */
export function useGridSections(
  properties: Readonly<UseGridSectionsProperties>,
): UseGridSectionsResult {
  const { events, groupColors, onOpenDay, timeZone } = properties;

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
        groupColors,
        onOpenDay,
        timeZone,
      }),
    [groupColors, onOpenDay, timeZone],
  );
  const renderDayHeader = useCallback(
    ({ day, view }: { day: Date; view: string }) =>
      // No other heading is the app's.
      view === "week" || view === "day"
        ? createElement(CalendarDayHeading, {
            className: "w-fit max-w-full",
            current: view,
            day: formatCalendarDate(day, timeZone),
            onOpenDay,
            timeZone,
          })
        : undefined,
    [formatCalendarDate, onOpenDay, timeZone],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { renderAllDaySection, renderDayHeader, renderMoreContent };
}
