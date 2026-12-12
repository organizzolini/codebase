import { useNameTint } from "../../../../../hooks/events/use-name-tint/use-name-tint";
import { NAME_TINT_PERCENT } from "../../../../../hooks/events/use-name-tint/use-name-tint.constants";
import { useEventOutline } from "../../../../../hooks/events/use-open-groups/hooks/use-event-outline/use-event-outline";
import { EventCalendar } from "../../../../events/event-calendar/event-calendar";

import type { CalendarEventRecord } from "../../../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The events of one open group on one day.
 */
export interface CalendarGroupListProperties {
  className?: string;
  events: readonly CalendarEventRecord[];
  /**
   * Whether the time is the start and the end, which a block of the hour grid reads its events by.
   */
  showRange?: boolean;
  /**
   * Whether each row starts with the event's time; it does when absent.
   */
  showTime?: boolean;
  timeZone: string;
}

// 🧩 Component

/**
 * Lists a group's events as outlined pills that fill in and wrap, every one of them.
 */
export function CalendarGroupList(
  properties: Readonly<CalendarGroupListProperties>,
): ReactNode {
  const {
    className,
    events,
    showRange = false,
    showTime = true,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { getNameTint } = useNameTint();
  const { getEventOutline } = useEventOutline();

  // 🏗 Setup
  let time: "none" | "range" | "start" = "none";

  if (showTime) {
    time = showRange ? "range" : "start";
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <ul
      className={`mt-1 flex flex-wrap items-start gap-1 ${className ?? ""}`}
      data-testid="calendar-group-list"
    >
      {events.map((event) => (
        <li
          key={event.id}
          className="bg-background relative max-w-full min-w-0 rounded-md border text-xs"
          style={{
            ...getNameTint(event.color, NAME_TINT_PERCENT),
            ...getEventOutline(),
          }}
        >
          <EventCalendar
            drawing={{ time, timeZone, variant: "list" }}
            event={event}
          />
        </li>
      ))}
    </ul>
  );
}
