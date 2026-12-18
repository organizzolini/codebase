import { useCallback } from "react";

import { NO_EVENTS } from "../../../../components/layout-calendar-frame/components/layout-calendar-week/layout-calendar-week.constants";

import { useCalendarLoader } from "./hooks/use-calendar-loader/use-calendar-loader";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { CalendarEventsContext } from "../../../../components/layout-calendar-frame/components/layout-calendar-week/layout-calendar-week.types";
import type { UseEventCalendarEventsResult } from "./use-event-calendar-events.types";
import type { CalendarEvent } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives how the events a layout draws become the event calendar's: none for the month, and a block's long event behind its block.
 */
export function useEventCalendarEvents(): UseEventCalendarEventsResult {
  // 🪝 Hooks
  const { toCalendarEvent } = useCalendarLoader();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The events drawn: none for the month; a block's long event.
   */
  const toCalendarEvents = useCallback(
    (
      events: readonly CalendarEventRecord[],
      context: Readonly<CalendarEventsContext>,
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
    },
    [toCalendarEvent],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { toCalendarEvents };
}
