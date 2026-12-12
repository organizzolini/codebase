import { NO_EVENTS } from "../../../../../../week.constants";
import { useCalendarEvents } from "../use-calendar-events/use-calendar-events";

import type { CalendarEventRecord } from "../../../../../../../calendar-loader/calendar-records.types";
import type { CalendarEventsContext } from "../../../../../../week.types";
import type { UseWeekEventsResult } from "./use-week-events.types";
import type { CalendarEvent } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the week events functions.
 */
export function useWeekEvents(): UseWeekEventsResult {
  // 🪝 Hooks
  const { toCalendarEvent } = useCalendarEvents();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The events the event calendar draws: none for the month, and for a block its long event.
   */
  function toCalendarEvents(
    events: readonly CalendarEventRecord[],
    context: Readonly<CalendarEventsContext>,
  ): CalendarEvent<CalendarEventRecord>[] {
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
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { toCalendarEvents };
}
