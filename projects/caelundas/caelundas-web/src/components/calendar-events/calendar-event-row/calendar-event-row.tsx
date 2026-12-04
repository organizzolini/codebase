import { useContext } from "react";

import { useEventFormat } from "../../../hooks/events/use-event-format/use-event-format";
import { useEventLabel } from "../../../hooks/events/use-event-label/use-event-label";
import { useEventStamp } from "../../../hooks/events/use-event-stamp/use-event-stamp";
import { CalendarSymbolsContext } from "../event-glyphs/calendar-symbols.constants";
import { EventGlyphs } from "../event-glyphs/event-glyphs";
import { EventQueryMenu } from "../event-query-menu/event-query-menu";
import { EventTagPills } from "../event-tag-pills/event-tag-pills";

import type { CalendarEventRecord } from "../../calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The event to show and the zone its time is read in.
 */
export interface CalendarEventRowProperties {
  className?: string;
  /**
   * Shows "Ongoing" in place of the time, for an event that began before
   * the first day a list shows.
   */
  ongoing?: boolean;
  record: CalendarEventRecord;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders one event as a list row: time, color, symbols, name, then its duration and tags as pills.
 */
export function CalendarEventRow(
  properties: Readonly<CalendarEventRowProperties>,
): ReactNode {
  const { className, ongoing = false, record, timeZone } = properties;

  // 🪝 Hooks
  const { formatDuration } = useEventStamp();

  const { formatEventSpan, formatEventTime } = useEventFormat();
  const { getEventLabel } = useEventLabel();
  const symbols = useContext(CalendarSymbolsContext);

  // 🏗 Setup
  const { glyphs, name } = getEventLabel(record);
  const time = ongoing ? "ongoing" : formatEventTime(record.start, timeZone);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-event-row"
    >
      <EventQueryMenu event={record}>
        <article
          aria-label={`${record.name}, ${time}`}
          className="flex h-full items-center gap-3 border-b px-4 py-2"
        >
          <span className="text-muted-foreground w-20 shrink-0 text-xs tabular-nums">
            {ongoing ? "Ongoing" : time}
          </span>
          <span
            aria-hidden="true"
            className="bg-primary size-2 shrink-0 rounded-full"
            style={
              record.color === null ? undefined : { background: record.color }
            }
          />
          <span className="flex min-w-0 flex-col">
            <span className="flex items-center gap-2 truncate text-sm font-medium">
              {glyphs === name ? null : (
                <span className="shrink-0 px-1 text-[1.5em] leading-none">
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
              <span className="truncate">{name}</span>
            </span>
            <span className="text-muted-foreground truncate text-xs">
              {record.durationMinutes === 0
                ? formatDuration(record.durationMinutes)
                : `${formatEventSpan(record.start, record.end, timeZone)} · ${formatDuration(record.durationMinutes)}`}
            </span>
            <EventTagPills
              className="mt-1 min-w-0"
              tags={record.tags}
            />
          </span>
        </article>
      </EventQueryMenu>
    </div>
  );
}
