import { useContext } from "react";

import { useEventLabel } from "../../../../../hooks/events/use-event-label/use-event-label";
import { CalendarEventTooltip } from "../../../../events/calendar-event-tooltip/calendar-event-tooltip";
import { CalendarSymbolsContext } from "../../../../events/event-glyphs/calendar-symbols.constants";
import { EventGlyphs } from "../../../../events/event-glyphs/event-glyphs";
import { EventQueryMenu } from "../../../../events/event-query-menu/event-query-menu";
import { Chip } from "../../chip";

import type { CalendarEventRecord } from "../../../../calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The event to draw, and extra text for screen readers.
 */
export interface EventChipProperties {
  className?: string;
  /**
   * The event's tags and duration, spelled out for a screen reader.
   */
  description?: string | undefined;
  event: CalendarEventRecord;
  /**
   * Whether to draw the event with no tooltip of its own, for a parent that has one.
   */
  plain?: boolean;
}

// 🧩 Component

/**
 * Draws an event as its glyphs, with a tooltip of its name; a screen reader gets the name and description in full.
 */
export function EventChip(
  properties: Readonly<EventChipProperties>,
): ReactNode {
  const { className = "min-w-0", description, event, plain } = properties;

  // 🪝 Hooks
  const { getEventLabel } = useEventLabel();
  const symbols = useContext(CalendarSymbolsContext);

  // 🏗 Setup
  const { glyphs, name } = getEventLabel(event);
  // An event drawn by its name needs it said once.
  const spoken =
    glyphs === name ? description : `${name}. ${description ?? ""}`;

  const symbolsNode =
    glyphs === name ? (
      glyphs
    ) : (
      // Symbols are drawn larger than the text of an event's name.
      <span
        className="py-0.5 text-[1.4em] leading-none"
        data-testid="calendar-event-symbols"
      >
        {symbols === "glyphs" ? (
          <EventGlyphs
            glyphs={glyphs}
            name={name}
          />
        ) : (
          glyphs
        )}
      </span>
    );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <Chip
      className={className}
      testId="calendar-event-chip"
    >
      <EventQueryMenu event={event}>
        {plain ? (
          symbolsNode
        ) : (
          <CalendarEventTooltip event={event}>
            {symbolsNode}
          </CalendarEventTooltip>
        )}
        {spoken === undefined ? null : (
          <span className="sr-only">{spoken}</span>
        )}
      </EventQueryMenu>
    </Chip>
  );
}
