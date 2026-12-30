import { ContextMenuContent } from "@codebase/presentation";

import { useMenuClick } from "../../hooks/use-menu-click/use-menu-click";
import { EventMenuItems } from "../event-menu-items/event-menu-items";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { EventQueryValue } from "../../event-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The event, and the query its choices read and change.
 */
export interface EventMenuContentProperties {
  className?: string;
  event: CalendarEventRecord;
  query: EventQueryValue;
}

// 🧩 Component

/**
 * Renders an event's menu of Group by, Sort by and Filter by, built when it opens.
 */
export function EventMenuContent(
  properties: Readonly<EventMenuContentProperties>,
): ReactNode {
  const { className = "contents", event, query } = properties;

  // 🪝 Hooks
  const { stopMenuClick } = useMenuClick();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="event-menu-content"
    >
      <ContextMenuContent onClick={stopMenuClick}>
        <EventMenuItems
          event={event}
          query={query}
        />
      </ContextMenuContent>
    </div>
  );
}
