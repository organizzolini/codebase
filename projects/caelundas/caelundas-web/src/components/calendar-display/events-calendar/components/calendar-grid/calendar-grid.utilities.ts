import { toCalendarEvent } from "../calendar-loader/calendar-events.utilities";

import { NO_EVENTS } from "./calendar-grid.constants";

import type { CalendarEventRecord } from "../calendar-loader/calendar-records.types";
import type { CalendarEvent } from "@codebase/presentation";

// 🌎 Public Functions

/**
 * The event a group block holds when it holds only one, which is drawn as itself, with no block around it.
 */
export function findOnlyMember(
  group: unknown,
  members: readonly CalendarEventRecord[] | undefined,
): CalendarEventRecord | undefined {
  return group !== undefined && members?.length === 1 ? members[0] : undefined;
}

/**
 * The events the event calendar draws: none for the month, and for a block its long event.
 */
export function toCalendarEvents(
  events: readonly CalendarEventRecord[],
  context: Readonly<{
    isMonth: boolean;
    origins: ReadonlyMap<string, CalendarEventRecord>;
  }>,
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
