import { EventCalendarBlock } from "./components/event-calendar-block/event-calendar-block";
import { EventCalendarGrid } from "./components/event-calendar-grid/event-calendar-grid";
import { EventCalendarList } from "./components/event-calendar-list/event-calendar-list";

import type { CalendarEventRecord } from "../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { EventCalendarDrawing } from "./event-calendar.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * An event of the calendar, and how it is drawn.
 */
export interface EventCalendarProperties {
  className?: string;
  drawing: EventCalendarDrawing;
  event: CalendarEventRecord;
}

// 🧩 Component

/**
 * Draws one event in the calendar layout: the hour grid's pill, a card in a group's block, or a row in a group's list.
 */
export function EventCalendar(
  properties: Readonly<EventCalendarProperties>,
): ReactNode {
  const { className, drawing, event } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="event-calendar"
      style={{ display: "contents" }}
    >
      {drawing.variant === "grid" && (
        <EventCalendarGrid
          description={drawing.description}
          edge={drawing.edge}
          event={event}
        />
      )}
      {drawing.variant === "block" && (
        <EventCalendarBlock
          event={event}
          style={drawing.style}
          timeZone={drawing.timeZone}
        />
      )}
      {drawing.variant === "list" && (
        <EventCalendarList
          event={event}
          time={drawing.time}
          timeZone={drawing.timeZone}
        />
      )}
    </div>
  );
}
