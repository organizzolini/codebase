import { use } from "react";

import { EventMenuItems } from "../../../../../../../calendar-page/components/index-calendar/components/event-menu/components/event-menu-items/event-menu-items";
import { EventQueryContext } from "../../../../../../../calendar-page/components/index-calendar/components/event-menu/event-menu.constants";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The event of the bar a right click landed on.
 */
export interface EventTimelineMenuProperties {
  className?: string;
  event: CalendarEventRecord;
}

// 🧩 Component

/**
 * Lists an event's Group by, Sort by and Filter by in the menu the Gantt opens from a right click anywhere on its bar.
 */
export function EventTimelineMenu(
  properties: Readonly<EventTimelineMenuProperties>,
): ReactNode {
  const { className = "contents", event } = properties;

  // 🪝 Hooks
  const query = use(EventQueryContext);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="event-timeline-menu"
    >
      {query === undefined ? null : (
        <EventMenuItems
          event={event}
          query={query}
        />
      )}
    </div>
  );
}
