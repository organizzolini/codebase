import { EventMenu } from "../../../../../event-menu/event-menu";
import { NAME_TINT_PERCENT } from "../../../../../table/components/table-event-row/components/table-name-cell/table-name-cell.constants";
import { useCalendarFormat } from "../../../../../timeline/hooks/use-calendar-format/use-calendar-format";
import { useNameTint } from "../../../../hooks/use-name-tint/use-name-tint";
import { EventHoverOverlay } from "../../../calendar-all-day/components/calendar-open-groups/components/event-hover-overlay/event-hover-overlay";
import { useEventOutline } from "../../../calendar-all-day/components/calendar-open-groups/hooks/use-event-outline/use-event-outline";
import { EventPill } from "../../../event-pill/event-pill";

import type { CalendarEventRecord } from "../../../../../calendar-loader/calendar-records.types";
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
  const { formatEventRange } = useCalendarFormat();
  const { getEventOutline } = useEventOutline();
  const { getNameTint } = useNameTint();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <EventMenu event={event}>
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
            <EventPill event={event} />
          </span>
        </div>
        <EventHoverOverlay event={event} />
      </div>
    </EventMenu>
  );
}
