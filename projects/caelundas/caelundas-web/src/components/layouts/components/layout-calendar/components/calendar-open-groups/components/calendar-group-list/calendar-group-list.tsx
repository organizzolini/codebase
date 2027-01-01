import { useNameTint } from "../../../../../../hooks/use-name-tint/use-name-tint";
import { NAME_TINT_PERCENT } from "../../../../../../hooks/use-name-tint/use-name-tint.constants";
import { useEventOutline } from "../../../../../../hooks/use-open-groups/hooks/use-event-outline/use-event-outline";
import { EventCalendar } from "../../../event-calendar/event-calendar";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The events of one open group on one day.
 */
export interface CalendarGroupListProperties {
  className?: string;
  events: readonly CalendarEventRecord[];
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
  const { className, events, showTime = true, timeZone } = properties;

  // 🪝 Hooks
  const { getNameTint } = useNameTint();
  const { getEventOutline } = useEventOutline();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-group-list"
      style={{ display: "contents" }}
    >
      <ul className="mt-1 flex flex-wrap items-start gap-1">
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
              drawing={{
                time: showTime ? "start" : "none",
                timeZone,
                variant: "list",
              }}
              event={event}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
