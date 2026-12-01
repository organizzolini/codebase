import { useContext } from "react";

import { ContextMenu, ContextMenuTrigger } from "@codebase/presentation";

import { EventQueryContent } from "./components/event-query-content/event-query-content";
import {
  EventQueryContext,
  EventQueryNestedContext,
} from "./event-query-menu.constants";

import type { CalendarEventRecord } from "../../calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The event a right click asks about, and what it is drawn as.
 */
export interface EventQueryMenuProperties {
  children?: ReactNode;
  className?: string;
  event: CalendarEventRecord;
}

// 🧩 Component

/**
 * Opens a menu on a right click of an event to group, sort or filter by its tags and timings. Inside another event menu, or with no query provided, it only holds its children, drawing no box.
 */
export function EventQueryMenu(
  properties: Readonly<EventQueryMenuProperties>,
): ReactNode {
  const { children, className = "contents", event } = properties;

  // 🪝 Hooks
  const query = useContext(EventQueryContext);
  const nested = useContext(EventQueryNestedContext);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="event-query-menu"
    >
      {query === undefined || nested ? (
        children
      ) : (
        <ContextMenu>
          <ContextMenuTrigger
            render={
              <div
                className="contents"
                data-testid="event-query-trigger"
              />
            }
          >
            <EventQueryNestedContext value>{children}</EventQueryNestedContext>
          </ContextMenuTrigger>
          <EventQueryContent
            event={event}
            query={query}
          />
        </ContextMenu>
      )}
    </div>
  );
}
