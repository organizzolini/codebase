import { use } from "react";

import { cn } from "@codebase/presentation";

import { EventQueryContext } from "../../../layouts/components/event-menu/event-menu.constants";

import { EventMenuItems } from "./components/event-menu-items/event-menu-items";

import type { CalendarEventRecord } from "../../../query-bar/components/query-data/components/data-loader/calendar-records.types";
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
  const { className, event } = properties;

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
      className={cn("contents", className)}
      event={event}
      query={query}
    />
  );
}
