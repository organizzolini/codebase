import { createElement, useCallback } from "react";

import { EventOverflowList } from "../../../../../../../components/events/event-overflow-list/event-overflow-list";
import { CalendarAllDay } from "../../../../../../../components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day";
import { useCalendarDays } from "../../../../../../query-data/use-calendar-days/use-calendar-days";

import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  UseGridSectionsProperties,
  UseGridSectionsResult,
} from "./use-grid-sections.types";
import type { EventCalendarSegment } from "@codebase/presentation";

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
    groupColors,
    grouping,
    onAllDayModeChange,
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
    (section: {
      days: Date[];
      segments: EventCalendarSegment<CalendarEventRecord>[];
    }) =>
      createElement(CalendarAllDay, {
        days: section.days,
        groupColors,
        grouping,
        mode: allDayMode,
        onModeChange: (mode) => {
          onAllDayModeChange?.(mode);
        },
        segments: section.segments,
        timeZone,
      }),
    [allDayMode, groupColors, grouping, onAllDayModeChange, timeZone],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { renderAllDaySection, renderMoreContent };
}
