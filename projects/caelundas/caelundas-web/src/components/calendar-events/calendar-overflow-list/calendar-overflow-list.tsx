import { useMemo } from "react";

import { useOverflowRows } from "../../../hooks/events/use-overflow-rows/use-overflow-rows";
import { formatCalendarDay } from "../../calendar-display/events-calendar/components/calendar-format/calendar-format.utilities";
import { VirtualList } from "../../calendar-display/virtual-list/virtual-list";
import { CalendarEventRow } from "../calendar-event-row/calendar-event-row";

import type { CalendarEventRecord } from "../../calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * One busy day and the events to pick from.
 */
export interface CalendarOverflowListProperties {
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
export function CalendarOverflowList(
  properties: Readonly<CalendarOverflowListProperties>,
): ReactNode {
  const { className, day, events, timeZone } = properties;

  // 🪝 Hooks
  const { getEventRowKey, getRowHeight, listDayEvents } = useOverflowRows();
  // The day's events in order, each once, an event already under way when
  // the day began marked ongoing, the way the table lists them.
  const rows = useMemo(
    () => listDayEvents(events, day, timeZone),
    [listDayEvents, day, events, timeZone],
  );

  // 🏗 Setup
  const title = formatCalendarDay(day);

  // 💪 Handlers
  const renderRow = (row: (typeof rows)[number]): ReactNode => (
    <CalendarEventRow
      className="h-full"
      ongoing={row.ongoing}
      record={row.record}
      timeZone={timeZone}
    />
  );

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-overflow-list"
    >
      <p className="text-muted-foreground px-1 py-1 text-xs font-medium">
        {title}
      </p>
      <VirtualList
        className="h-64"
        getRowHeight={getRowHeight}
        getRowKey={getEventRowKey}
        label={`Events on ${title}`}
        renderRow={renderRow}
        rows={rows}
      />
    </div>
  );
}
