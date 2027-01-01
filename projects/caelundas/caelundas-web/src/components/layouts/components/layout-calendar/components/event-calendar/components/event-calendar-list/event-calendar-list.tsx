import { EventMenu } from "../../../../../../../calendar-page/components/index-calendar/components/event-menu/event-menu";
import { useEventFormat } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-event-format/use-event-format";
import { EventHoverOverlay } from "../event-hover-overlay/event-hover-overlay";
import { EventPill } from "../event-pill/event-pill";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * An event in a group's list, and what its row starts with.
 */
export interface EventCalendarListProperties {
  className?: string;
  event: CalendarEventRecord;
  /**
   * Whether the row starts with the event's start.
   */
  time: "none" | "start";
  timeZone: string;
}

// 🧩 Component

/**
 * Draws an event as a row of its time, its pill and the hover card, under a right click menu.
 */
export function EventCalendarList(
  properties: Readonly<EventCalendarListProperties>,
): ReactNode {
  const { className, event, time, timeZone } = properties;

  // 🪝 Hooks
  const { describeEvent, formatEventTime } = useEventFormat();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  // The menu's box fills the pill, padding included, so a right click anywhere on it opens the menu.
  return (
    <div
      className={className}
      data-testid="event-calendar-list"
      style={{ display: "contents" }}
    >
      <EventMenu
        event={event}
        triggerClassName="flex min-h-6 max-w-full min-w-0 items-center gap-x-1.5 px-1.5"
      >
        {time === "none" ? null : (
          <span className="text-muted-foreground w-16 shrink-0 whitespace-nowrap tabular-nums">
            {formatEventTime(event.start, timeZone)}
          </span>
        )}
        <EventPill
          description={describeEvent(event)}
          event={event}
        />
        <EventHoverOverlay event={event} />
      </EventMenu>
    </div>
  );
}
