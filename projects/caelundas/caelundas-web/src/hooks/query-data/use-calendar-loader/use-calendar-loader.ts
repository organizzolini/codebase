import { useCallback } from "react";

import { MINUTE_MILLISECONDS } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-events.constants";
import { useEventLabel } from "../../events/use-event-label/use-event-label";

import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseCalendarLoaderResult } from "./use-calendar-loader.types";
import type { CalendarEvent } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the calendar loader functions.
 */
export function useCalendarLoader(): UseCalendarLoaderResult {
  // 🪝 Hooks
  const { getEventLabel } = useEventLabel();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Maps a database event to the calendar's model, giving an instant one minute, since zero-length events draw nothing.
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
