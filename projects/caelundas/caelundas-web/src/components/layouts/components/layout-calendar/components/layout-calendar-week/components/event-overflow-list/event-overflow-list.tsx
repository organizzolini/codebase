import { useMemo } from "react";

import { formatCalendarDay } from "../../../../../../hooks/use-event-format/calendar-format.utilities";
import { EventRow } from "../../../../../event-row/event-row";
import { VirtualList } from "../../../../../layout-timeline/components/event-cluster-dialog/components/virtual-list/virtual-list";

import { useOverflowRows } from "./hooks/use-overflow-rows/use-overflow-rows";

import type { CalendarEventRecord } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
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
  const { getRowHeight, getRowKey, listDayEvents } = useOverflowRows();
  // The day's events in order, each once, an event already under way when
  // the day began marked ongoing, the way the table lists them.
  const rows = useMemo(
    () => listDayEvents(events, day, timeZone),
    [day, events, listDayEvents, timeZone],
  );

  // 🏗 Setup
  const title = formatCalendarDay(day);

  // 💪 Handlers
  const renderRow = (row: (typeof rows)[number]): ReactNode => (
    <EventRow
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
      data-testid="event-overflow-list"
    >
      <p className="text-muted-foreground px-1 py-1 text-xs font-medium">
        {title}
      </p>
      <VirtualList
        className="h-64"
        getRowHeight={getRowHeight}
        getRowKey={getRowKey}
        label={`Events on ${title}`}
        renderRow={renderRow}
        rows={rows}
      />
    </div>
  );
}
