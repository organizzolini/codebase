import { use } from "react";

import { EventQueryItems } from "../../../../calendar-events/event-query-menu/components/event-query-items/event-query-items";
import { EventQueryContext } from "../../../../calendar-events/event-query-menu/event-query-menu.constants";

import type { CalendarEventRecord } from "../../../../calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The event of the bar a right click landed on.
 */
export interface TimelineBarMenuProperties {
  event: CalendarEventRecord;
}

// 🧩 Component

/**
 * Lists an event's Group by, Sort by and Filter by in the menu the Gantt opens from a right click anywhere on its bar.
 */
export function TimelineBarMenu(
  properties: Readonly<TimelineBarMenuProperties>,
): ReactNode {
  const { event } = properties;

  // 🪝 Hooks
  const query = use(EventQueryContext);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (query === undefined) {
    return null;
  }

  // 🎨 Markup
  return (
    <EventQueryItems
      event={event}
      query={query}
    />
  );
}
