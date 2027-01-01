import { useCallback } from "react";

import { MINUTE_MILLISECONDS } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-event-format/calendar-format.constants";
import { useEventLabel } from "../../../../../../../layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { UseCalendarLoaderResult } from "./use-calendar-loader.types";
import type { CalendarEvent } from "@codebase/presentation";

// 🧩 Hook

/**
 * Maps a database event to the calendar's model, giving instants one minute.
 */
export function useCalendarLoader(): UseCalendarLoaderResult {
  // 🪝 Hooks
  const { getEventLabel } = useEventLabel();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Maps a database event; instants get one minute, as zero-length draws nothing.
   */
  const toCalendarEvent = useCallback(
    (record: CalendarEventRecord): CalendarEvent<CalendarEventRecord> => {
      const end =
        record.durationMinutes === 0
          ? new Date(record.start.getTime() + MINUTE_MILLISECONDS)
          : record.end;

      return {
        ...(record.color === null ? {} : { color: record.color }),
        data: record,
        end,
        id: record.id,
        readOnly: true,
        start: record.start,
        title: getEventLabel(record).glyphs,
      };
    },
    [getEventLabel],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { toCalendarEvent };
}
