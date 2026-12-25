import { useCallback } from "react";

import { EventRow } from "./components/event-row/event-row";
import { VirtualList } from "./components/virtual-list/virtual-list";
import { useEventRowHeight } from "./hooks/use-event-row-height/use-event-row-height";

import type { CalendarEventRecord } from "../../../calendar-frame/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Virtualized event rows and the time zone their timestamps render in.
 */
export interface EventRowListProperties {
  className?: string;
  label: string;
  listClassName?: string;
  rows: readonly Readonly<{
    ongoing?: boolean;
    record: CalendarEventRecord;
  }>[];
  timeZone: string;
}

// 🧩 Component

/**
 * Renders a virtualized list of event rows sized by their attribute count.
 */
export function EventRowList(
  properties: Readonly<EventRowListProperties>,
): ReactNode {
  const { className, label, listClassName, rows, timeZone } = properties;

  // 🪝 Hooks
  const { getEventRowHeight } = useEventRowHeight();

  // 🏗 Setup
  const getRowKey = useCallback(
    (row: Readonly<{ record: CalendarEventRecord }>): string => row.record.id,
    [],
  );
  const getRowHeight = useCallback(
    (row: Readonly<{ record: CalendarEventRecord }>, width: number): number =>
      getEventRowHeight(row.record.attributes, width),
    [getEventRowHeight],
  );

  // 💪 Handlers
  const renderRow = (
    row: Readonly<{ ongoing?: boolean; record: CalendarEventRecord }>,
  ): ReactNode => (
    <EventRow
      className="h-full"
      ongoing={row.ongoing === true}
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
      data-testid="event-row-list"
    >
      <VirtualList
        {...(listClassName === undefined ? {} : { className: listClassName })}
        getRowHeight={getRowHeight}
        getRowKey={getRowKey}
        label={label}
        renderRow={renderRow}
        rows={rows}
      />
    </div>
  );
}
