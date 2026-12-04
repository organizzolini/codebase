import { useMemo } from "react";

import { NO_EVENTS } from "../../../components/calendar-display/events-calendar/components/calendar-grid/calendar-grid.constants";
import { useCalendarEvents } from "../use-calendar-events/use-calendar-events";

import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { UseGridEventsResult } from "./use-grid-events.types";
import type { CalendarEvent } from "@codebase/presentation";

// 🧩 Hook

/**
 * Lists the events the event calendar draws.
 */
export function useGridEvents(): UseGridEventsResult {
  // 🪝 Hooks

  const { toCalendarEvent } = useCalendarEvents();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const toCalendarEvents = (
      events: readonly CalendarEventRecord[],
      context: Readonly<{
        isMonth: boolean;
        origins: ReadonlyMap<string, CalendarEventRecord>;
      }>,
    ): CalendarEvent<CalendarEventRecord>[] => {
      if (context.isMonth) {
        return NO_EVENTS;
      }

      const calendarEvents: CalendarEvent<CalendarEventRecord>[] = [];

      for (const event of events) {
        const origin = context.origins.get(event.id);
        const mapped = toCalendarEvent(event);

        calendarEvents.push(
          origin === undefined ? mapped : { ...mapped, data: origin },
        );
      }

      return calendarEvents;
    };

    return { toCalendarEvents };
  }, [toCalendarEvent]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
