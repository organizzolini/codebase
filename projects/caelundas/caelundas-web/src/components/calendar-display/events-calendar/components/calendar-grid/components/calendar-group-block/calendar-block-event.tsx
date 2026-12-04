import { useNameTint } from "../../../../../../../hooks/colors/use-name-tint/use-name-tint";
import { useEventFormat } from "../../../../../../../hooks/events/use-event-format/use-event-format";
import { useEventOutline } from "../../../../../../../hooks/grid/use-event-outline/use-event-outline";
import { CalendarEventChip } from "../../../../../../calendar-events/calendar-event-chip/calendar-event-chip";
import { EventQueryMenu } from "../../../../../../calendar-events/event-query-menu/event-query-menu";
import { NAME_TINT_PERCENT } from "../../../../../calendar-table/components/table-name-cell/table-name-cell.constants";

import type { CalendarEventRecord } from "../../../calendar-loader/calendar-records.types";
import type { CSSProperties, ReactNode } from "react";

// 🔖 Type

/**
 * An event, where its card sits in the block, and its zone.
 */
export interface CalendarBlockEventProperties {
  event: CalendarEventRecord;
  style: CSSProperties;
  timeZone: string;
}

// 🧩 Component

/**
 * Draws one event as a card at its own start, with its times and its right-click menu.
 */
export function CalendarBlockEvent(
  properties: Readonly<CalendarBlockEventProperties>,
): ReactNode {
  const { event, style, timeZone } = properties;

  // 🪝 Hooks
  const { getNameTint } = useNameTint();

  const { formatEventRange } = useEventFormat();
  const { getEventOutline } = useEventOutline();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <EventQueryMenu event={event}>
      <div
        className="bg-background @container absolute min-w-0 overflow-hidden rounded-md border text-xs"
        data-testid="calendar-block-event"
        style={{
          ...style,
          ...getNameTint(event.color, NAME_TINT_PERCENT),
          ...getEventOutline(),
        }}
        title={`${formatEventRange(event, timeZone)} ${event.name}`}
      >
        <div className="flex h-6 min-w-0 items-center gap-1 px-1">
          <span className="text-muted-foreground shrink-0 whitespace-nowrap tabular-nums @max-[9rem]:hidden">
            {formatEventRange(event, timeZone)}
          </span>
          <span className="block min-w-0 overflow-hidden">
            <CalendarEventChip event={event} />
          </span>
        </div>
      </div>
    </EventQueryMenu>
  );
}
