import { useEventOutline } from "../../../../../../../../../hooks/events/use-event-outline/use-event-outline";
import { useNameTint } from "../../../../../../../../../hooks/params/use-name-tint/use-name-tint";
import { useCalendarFormat } from "../../../../../../../../../hooks/query-data/use-calendar-format/use-calendar-format";
import { EventPill } from "../../../../../../../../controls/pill/components/event-pill/event-pill";
import { EventHoverOverlay } from "../../../../../../../../events/event-hover-overlay/event-hover-overlay";
import { EventQueryMenu } from "../../../../../../../../events/event-query-menu/event-query-menu";
import { NAME_TINT_PERCENT } from "../../../../../../../../layouts/layout-database-table/components/table-name-cell/table-name-cell.constants";

import type { CalendarEventRecord } from "../../../data-loader/calendar-records.types";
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
  const { describeEvent, formatEventRange, formatEventTime } =
    useCalendarFormat();
  const { getEventOutline } = useEventOutline();

  // 🏗 Setup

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
          {/* The menu's box fills the pill, padding included, so a right click anywhere on it opens the menu. */}
          <EventQueryMenu
            event={event}
            triggerClassName={`flex min-h-6 max-w-full min-w-0 items-center gap-x-1.5 px-1.5 ${showRange ? "flex-wrap" : ""}`}
          >
            {showTime ? (
              <span
                className={`text-muted-foreground shrink-0 tabular-nums whitespace-nowrap ${showRange ? "" : "w-16"}`}
              >
                {showRange
                  ? formatEventRange(event, timeZone)
                  : formatEventTime(event.start, timeZone)}
              </span>
            ) : null}
            <EventPill
              description={describeEvent(event)}
              event={event}
            />
            <EventHoverOverlay event={event} />
          </EventQueryMenu>
        </li>
      ))}
    </ul>
  );
}
