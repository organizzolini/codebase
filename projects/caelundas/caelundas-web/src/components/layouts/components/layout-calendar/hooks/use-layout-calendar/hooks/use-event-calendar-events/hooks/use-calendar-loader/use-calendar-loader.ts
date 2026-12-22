import { useCallback } from "react";

import {
  OPEN_END,
  OPEN_START,
} from "../../../../../../../../../calendar-frame/events-api.constants";
import { useEventLabel } from "../../../../../../../layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label";

import { MINUTE_MILLISECONDS } from "./use-calendar-loader.constants";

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
   * Maps a database event; instants get one minute, as zero-length draws nothing, and open edges the last date they can be drawn to.
   */
  const toCalendarEvent = useCallback(
    (record: CalendarEventRecord): CalendarEvent<CalendarEventRecord> => {
      const start = record.start ?? OPEN_START;
      const end =
        record.durationMinutes === 0
          ? new Date(start.getTime() + MINUTE_MILLISECONDS)
          : (record.end ?? OPEN_END);

      return {
        ...(record.color === null ? {} : { color: record.color }),
        data: record,
        end,
        id: record.id,
        readOnly: true,
        start,
        title: getEventLabel(record).glyphs,
      };
    },
    [getEventLabel],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { toCalendarEvent };
}
