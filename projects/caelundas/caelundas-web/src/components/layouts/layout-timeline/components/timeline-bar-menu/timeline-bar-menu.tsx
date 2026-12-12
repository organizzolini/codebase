import { use } from "react";

import { EventMenuItems } from "../../../../events/event-menu/components/event-menu-items/event-menu-items";
import { EventQueryContext } from "../../../../events/event-menu/event-menu.constants";

import type { CalendarEventRecord } from "../../../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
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
    <EventMenuItems
      event={event}
      query={query}
    />
  );
}
