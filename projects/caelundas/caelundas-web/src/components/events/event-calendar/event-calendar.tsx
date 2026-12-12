import { EventCalendarBlock } from "./components/event-calendar-block/event-calendar-block";
import { EventCalendarGrid } from "./components/event-calendar-grid/event-calendar-grid";
import { EventCalendarList } from "./components/event-calendar-list/event-calendar-list";

import type { CalendarEventRecord } from "../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { CSSProperties, ReactNode } from "react";

// 🔖 Type

/**
 * An event of the calendar, and where it is drawn: as the hour grid's pill, a card in a block, or a row of a list.
 */
export interface EventCalendarProperties {
  className?: string;
  /**
   * What the grid's pill says beside the title and time.
   */
  description?: string | undefined;
  /**
   * The end of a long event the grid's block marks, `start` or `end`.
   */
  edge?: string | undefined;
  event: CalendarEventRecord;
  /**
   * Where a block's card sits in its block.
   */
  style?: CSSProperties | undefined;
  /**
   * What a list's row starts with; nothing when absent.
   */
  time?: "none" | "range" | "start" | undefined;
  /**
   * The zone times are written in; UTC when absent.
   */
  timeZone?: string | undefined;
  variant: "block" | "grid" | "list";
}

// 🧩 Component

/**
 * Draws one event in the calendar layout: the hour grid's pill, a card in a group's block, or a row in a group's list.
 */
export function EventCalendar(
  properties: Readonly<EventCalendarProperties>,
): ReactNode {
  const {
    className,
    description,
    edge,
    event,
    style = {},
    time = "none",
    timeZone = "UTC",
    variant,
  } = properties;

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
      {variant === "grid" ? (
        <EventCalendarGrid
          description={description}
          edge={edge}
          event={event}
        />
      ) : variant === "block" ? (
        <EventCalendarBlock
          event={event}
          style={style}
          timeZone={timeZone}
        />
      ) : (
        <EventCalendarList
          event={event}
          time={time}
          timeZone={timeZone}
        />
      )}
    </div>
  );
}
