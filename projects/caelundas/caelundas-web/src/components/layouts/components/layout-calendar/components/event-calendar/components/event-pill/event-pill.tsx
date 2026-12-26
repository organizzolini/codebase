import { useContext } from "react";

import { CalendarSymbolsContext } from "../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.constants";
import { EventGlyphs } from "../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/event-glyphs";
import { EventMenu } from "../../../../../../../calendar-page/components/index-calendar/components/event-menu/event-menu";
import { useEventLabel } from "../../../../../layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label";
import { Pill } from "../../../../../pill/pill";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The event to draw, and extra text for screen readers.
 */
export interface EventPillProperties {
  className?: string;
  /**
   * The event's attributes and duration, spelled out for a screen reader.
   */
  description?: string | undefined;
  event: CalendarEventRecord;
}

// 🧩 Component

/**
 * Draws an event as its glyphs; a screen reader gets the name and description in full.
 */
export function EventPill(
  properties: Readonly<EventPillProperties>,
): ReactNode {
  const { className = "min-w-0", description, event } = properties;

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
    <div
      className={className}
      data-testid="event-pill"
      style={{ display: "contents" }}
    >
      <Pill
        className={className}
        testId="calendar-event-pill"
      >
        <EventMenu event={event}>
          {symbolsNode}
          {spoken === undefined ? null : (
            <span className="sr-only">{spoken}</span>
          )}
        </EventMenu>
      </Pill>
    </div>
  );
}
