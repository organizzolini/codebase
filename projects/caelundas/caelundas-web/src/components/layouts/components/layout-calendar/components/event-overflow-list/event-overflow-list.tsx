import { useMemo } from "react";

import { formatCalendarDay } from "../../../../../calendar-page/components/index-calendar/hooks/use-event-format/calendar-format.utilities";
import { EventRowList } from "../../../event-row-list/event-row-list";

import { useOverflowRows } from "./hooks/use-overflow-rows/use-overflow-rows";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * One busy day and the events to pick from.
 */
export interface EventOverflowListProperties {
  className?: string;
  /**
   * The day as `YYYY-MM-DD` in the data's zone.
   */
  day: string;
  events: readonly CalendarEventRecord[];
  timeZone: string;
}

// 🧩 Component

/**
 * Renders a month cell's "+N more" day as a list drawing only the rows on screen.
 */
export function EventOverflowList(
  properties: Readonly<EventOverflowListProperties>,
): ReactNode {
  const { className, day, events, timeZone } = properties;

  // 🪝 Hooks
  const { listDayEvents } = useOverflowRows();
  // The day's events in order, each once, an event already under way when
  // the day began marked ongoing, the way the table lists them.
  const rows = useMemo(
    () => listDayEvents(events, day, timeZone),
    [day, events, listDayEvents, timeZone],
  );

  // 🏗 Setup
  const title = formatCalendarDay(day);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="event-overflow-list"
    >
      <p className="text-muted-foreground px-1 py-1 text-xs font-medium">
        {title}
      </p>
      <EventRowList
        className="contents"
        label={`Events on ${title}`}
        listClassName="h-64"
        rows={rows}
        timeZone={timeZone}
      />
    </div>
  );
}
