import { useCalendarFormat } from "../../../../../hooks/query-data/use-calendar-format/use-calendar-format";
import { EventPill } from "../../../../controls/pill/components/event-pill/event-pill";
import { EventHoverOverlay } from "../../../event-hover-overlay/event-hover-overlay";
import { EventMenu } from "../../../event-menu/event-menu";

import type { CalendarEventRecord } from "../../../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * An event in a group's list, and what its row starts with.
 */
export interface EventCalendarListProperties {
  className?: string;
  event: CalendarEventRecord;
  /**
   * What the row starts with: nothing, the event's start, or its start and end, which a block of the hour grid reads its events by.
   */
  time: "none" | "range" | "start";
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
  const { describeEvent, formatEventRange, formatEventTime } =
    useCalendarFormat();

  // 🏗 Setup
  const isRange = time === "range";

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  // The menu's box fills the pill, padding included, so a right click anywhere on it opens the menu.
  return (
    <EventMenu
      {...(className === undefined ? {} : { className })}
      event={event}
      triggerClassName={`flex min-h-6 max-w-full min-w-0 items-center gap-x-1.5 px-1.5 ${isRange ? "flex-wrap" : ""}`}
    >
      {time === "none" ? null : (
        <span
          className={`text-muted-foreground shrink-0 tabular-nums whitespace-nowrap ${isRange ? "" : "w-16"}`}
        >
          {isRange
            ? formatEventRange(event, timeZone)
            : formatEventTime(event.start, timeZone)}
        </span>
      )}
      <EventPill
        description={describeEvent(event)}
        event={event}
      />
      <EventHoverOverlay event={event} />
    </EventMenu>
  );
}
