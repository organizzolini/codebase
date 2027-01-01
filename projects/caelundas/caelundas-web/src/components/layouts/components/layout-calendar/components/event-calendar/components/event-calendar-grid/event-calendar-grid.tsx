import { EventMenu } from "../../../../../../../calendar-page/components/index-calendar/components/event-menu/event-menu";
import { LABEL_ATTRIBUTE } from "../../../../layout-calendar.constants";
import { EventHoverOverlay } from "../event-hover-overlay/event-hover-overlay";
import { EventPill } from "../event-pill/event-pill";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * An event of the hour grid, and how its pill is described.
 */
export interface EventCalendarGridProperties {
  className?: string;
  /**
   * What the pill says beside the title and time.
   */
  description: string | undefined;
  /**
   * The end of a long event this block marks, `start` or `end`; none for an event of its own.
   */
  edge?: string | undefined;
  event: CalendarEventRecord;
}

// 🧩 Component

/**
 * Draws an hour-grid event as its pill, labeled at the visible top of a tall block, marked when a long event's end.
 */
export function EventCalendarGrid(
  properties: Readonly<EventCalendarGridProperties>,
): ReactNode {
  const { className, description, edge, event } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  // A block's clipped side is squared off by the surface classes, which read this marker.
  return (
    <div
      className={className}
      data-testid="event-calendar-grid"
      style={{ display: "contents" }}
    >
      <EventMenu
        event={event}
        triggerClassName="relative block h-full w-full min-w-0"
      >
        <span
          className="block h-full w-full min-w-0"
          data-edge={edge}
          data-testid="calendar-grid-event"
        >
          {/* The label stays at the top of the visible part of a tall block, until the block's end pushes it out. */}
          <span
            className="sticky top-0 flex h-(--ec-event-min-h,2.25rem) items-center"
            data-testid="calendar-grid-event-label"
            {...{ [LABEL_ATTRIBUTE]: "" }}
          >
            <EventPill
              description={description}
              event={event}
            />
          </span>
          <EventHoverOverlay event={event} />
        </span>
      </EventMenu>
    </div>
  );
}
