import { EventTooltip } from "./components/event-tooltip/event-tooltip";

import type { CalendarEventRecord } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The event whose hover card opens, and the box it covers.
 */
export interface EventHoverOverlayProperties {
  /**
   * Sizes the overlay; it must sit in a positioned box that is the event's whole surface.
   */
  className?: string;
  event: CalendarEventRecord;
}

// 🧩 Component

/**
 * Covers an event's whole box with its hover card's trigger, so hovering any part of the event opens the card.
 */
export function EventHoverOverlay(
  properties: Readonly<EventHoverOverlayProperties>,
): ReactNode {
  const { className = "absolute inset-0", event } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="event-hover-overlay"
    >
      <EventTooltip
        className="size-full"
        event={event}
      >
        <span className="block size-full" />
      </EventTooltip>
    </div>
  );
}
