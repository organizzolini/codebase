import { useContext } from "react";

import { useEventFormat } from "../../../../../../hooks/use-event-format/use-event-format";
import { TagPills } from "../../../../../event-row/components/tag-pills/tag-pills";
import { CalendarSymbolsContext } from "../../../../../tag-lead/components/event-glyphs/calendar-symbols.constants";
import { EventGlyphs } from "../../../../../tag-lead/components/event-glyphs/event-glyphs";
import { useEventLabel } from "../../../../hooks/use-event-label/use-event-label";

import { useCardGlyphs } from "./hooks/use-card-glyphs/use-card-glyphs";

import type { CalendarEventRecord } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The event, and optional text replacing its name and description. */
export interface EventCardProperties {
  className?: string;
  event: CalendarEventRecord;
  label?: undefined | { details?: string; name: string };
}

// 🧩 Component

/** Renders an event's hover card: its symbols, English name, when it is, and tags as pills, laid out by the card it sits in. */
export function EventCard(
  properties: Readonly<EventCardProperties>,
): ReactNode {
  const { className, event, label } = properties;

  // 🪝 Hooks
  const { formatEventWhen } = useEventFormat();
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
      data-testid="event-card"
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
