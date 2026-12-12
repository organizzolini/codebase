import { useContext } from "react";

import { useCalendarFormat } from "../../../hooks/calendar/use-calendar-format/use-calendar-format";
import { useCardGlyphs } from "../../../hooks/events/use-card-glyphs/use-card-glyphs";
import { useEventLabel } from "../../../hooks/events/use-event-label/use-event-label";
import { TagPills } from "../../controls/pill/components/tag-pills/tag-pills";
import { CalendarSymbolsContext } from "../event-glyphs/calendar-symbols.constants";
import { EventGlyphs } from "../event-glyphs/event-glyphs";

import type { CalendarEventRecord } from "../../calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The event, and optional text replacing its name and description. */
export interface CalendarEventCardProperties {
  className?: string;
  event: CalendarEventRecord;
  label?: undefined | { details?: string; name: string };
}

// 🧩 Component

/** Renders an event's hover card: its symbols, English name, when it is, and tags as pills, laid out by the card it sits in. */
export function CalendarEventCard(
  properties: Readonly<CalendarEventCardProperties>,
): ReactNode {
  const { className, event, label } = properties;

  // 🪝 Hooks
  const { formatEventWhen } = useCalendarFormat();
  const { getEventLabel } = useEventLabel();
  const symbols = useContext(CalendarSymbolsContext);
  const eventLabel = getEventLabel(event);
  // A marker that stands for several events has no symbols of its own, and
  // an event drawn by its name has none to add.
  const { glyphs } = useCardGlyphs(label, eventLabel);

  // 🏗 Setup
  const { details, name } = label ?? eventLabel;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-event-card"
    >
      {glyphs === undefined ? null : (
        <span
          className="py-1 text-[1.5em] leading-none"
          data-testid="calendar-event-tooltip-symbols"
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
      )}
      <span className="font-medium">{name}</span>
      {details === undefined ? null : (
        <span className="opacity-80">{details}</span>
      )}
      {label === undefined ? (
        <span
          className="opacity-80"
          data-testid="calendar-event-card-time"
        >
          {formatEventWhen(event)}
        </span>
      ) : null}
      {event.tags.length === 0 ? null : (
        <span className="mt-1 block max-w-xs">
          <TagPills tags={event.tags} />
        </span>
      )}
    </div>
  );
}
