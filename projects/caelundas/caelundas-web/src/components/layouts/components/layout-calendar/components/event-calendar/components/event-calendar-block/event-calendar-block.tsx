import { EventMenu } from "../../../../../../../calendar-page/components/index-calendar/components/event-menu/event-menu";
import { useEventFormat } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-event-format/use-event-format";
import { useNameTint } from "../../../../../../hooks/use-name-tint/use-name-tint";
import { NAME_TINT_PERCENT } from "../../../../../../hooks/use-name-tint/use-name-tint.constants";
import { useEventOutline } from "../../../../../../hooks/use-open-groups/hooks/use-event-outline/use-event-outline";
import { EventHoverOverlay } from "../event-hover-overlay/event-hover-overlay";
import { EventPill } from "../event-pill/event-pill";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { CSSProperties, ReactNode } from "react";

// 🔖 Type

/**
 * An event, where its card sits in the block, and its zone.
 */
export interface EventCalendarBlockProperties {
  className?: string;
  event: CalendarEventRecord;
  style: CSSProperties;
  timeZone: string;
}

// 🧩 Component

/**
 * Draws one event as a card at its own start, with its times and its right-click menu.
 */
export function EventCalendarBlock(
  properties: Readonly<EventCalendarBlockProperties>,
): ReactNode {
  const { className, event, style, timeZone } = properties;

  // 🪝 Hooks
  const { formatEventRange } = useEventFormat();
  const { getEventOutline } = useEventOutline();
  const { getNameTint } = useNameTint();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="event-calendar-block"
      style={{ display: "contents" }}
    >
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
          <div className="flex h-6 min-w-0 items-center gap-1 px-1.5">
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
    </div>
  );
}
