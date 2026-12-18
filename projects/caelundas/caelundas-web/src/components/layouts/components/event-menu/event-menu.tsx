import { useContext } from "react";

import { ContextMenu, ContextMenuTrigger } from "@codebase/presentation";

import { EventMenuContent } from "./components/event-menu-content/event-menu-content";
import {
  EventQueryContext,
  EventQueryNestedContext,
} from "./event-menu.constants";

import type { CalendarEventRecord } from "../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The event a right click asks about, and how it is drawn. */
export interface EventMenuProperties {
  children?: ReactNode;
  className?: string;
  event: CalendarEventRecord;
  /**
   * The box a right click lands on; it must fill the event's whole surface, as a click outside it opens no menu.
   */
  triggerClassName?: string;
}

// 🧩 Component

/**
 * Opens a menu on right click to group, sort or filter by an event; nested or without a query, it only holds its children.
 */
export function EventMenu(
  properties: Readonly<EventMenuProperties>,
): ReactNode {
  const {
    children,
    className = "contents",
    event,
    triggerClassName = "contents",
  } = properties;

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
      data-testid="event-menu"
    >
      {query === undefined || nested ? (
        children
      ) : (
        <ContextMenu>
          <ContextMenuTrigger
            render={
              <div
                className={triggerClassName}
                data-testid="event-query-trigger"
              />
            }
          >
            <EventQueryNestedContext value>{children}</EventQueryNestedContext>
          </ContextMenuTrigger>
          <EventMenuContent
            event={event}
            query={query}
          />
        </ContextMenu>
      )}
    </div>
  );
}
