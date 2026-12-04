import { useMemo } from "react";

import { MINUTE_MILLISECONDS } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-events.constants";
import { useEventLabel } from "../use-event-label/use-event-label";

import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { UseCalendarEventsResult } from "./use-calendar-events.types";
import type { CalendarEvent } from "@codebase/presentation";

// 🧩 Hook

/**
 * Maps a database event to the calendar's model.
 */
export function useCalendarEvents(): UseCalendarEventsResult {
  // 🪝 Hooks

  const { getEventLabel } = useEventLabel();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const toCalendarEvent = (
      record: CalendarEventRecord,
    ): CalendarEvent<CalendarEventRecord> => {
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
    };

    return { toCalendarEvent };
  }, [getEventLabel]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
