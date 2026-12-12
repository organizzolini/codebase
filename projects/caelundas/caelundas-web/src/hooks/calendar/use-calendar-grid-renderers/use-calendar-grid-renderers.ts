import { createElement, useCallback } from "react";

import { EventOverflowList } from "../../../components/events/event-overflow-list/event-overflow-list";
import { CalendarAllDay } from "../../../components/layouts/layout-calendar-week/components/calendar-all-day/calendar-all-day";
import { WeekEvent } from "../../../components/layouts/layout-calendar-week/components/week-event/week-event";
import { CalendarDayLink } from "../../../components/layouts/layouts/components/calendar-day-link/calendar-day-link";
import { useCalendarDays } from "../../query-data/use-calendar-days/use-calendar-days";
import { useCalendarFormat } from "../../query-data/use-calendar-format/use-calendar-format";

import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  UseCalendarGridRenderersProperties,
  UseCalendarGridRenderersResult,
} from "./use-calendar-grid-renderers.types";
import type {
  EventCalendarRenderEventProps,
  EventCalendarSegment,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * Makes the functions the event calendar draws its events, its all-day row, its week's day headings and its "+N more" lists with.
 */
export function useCalendarGridRenderers(
  properties: Readonly<UseCalendarGridRenderersProperties>,
): UseCalendarGridRenderersResult {
  const {
    allDayMode,
    clustered,
    events,
    groupColors,
    grouping,
    onAllDayModeChange,
    onOpenDay,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();
  const { describeEvent, formatDayHeading } = useCalendarFormat();
  // A pill's label holds only title and time; its tags are spelled out inside.
  const renderEvent = useCallback(
    (eventProperties: EventCalendarRenderEventProps<CalendarEventRecord>) => {
      const { event, eventId } = eventProperties.occurrence;

      return event.data === undefined
        ? event.title
        : createElement(WeekEvent, {
            description: describeEvent(
              clustered.origins.get(eventId) ?? event.data,
            ),
            eventId,
            expanded: clustered.expanded.has(eventId),
            group: clustered.groups.get(eventId),
            groupColors,
            grouping,
            members: clustered.members.get(eventId),
            record: event.data,
            timeZone,
          });
    },
    [clustered, groupColors, grouping, timeZone],
  );
  // A busy day's "+N more" lists the whole day, as a windowed list, out of
  // every event loaded rather than only the ones its cell left out.
  const renderMoreContent = useCallback(
    (moreProperties: { day: Date }) =>
      createElement(EventOverflowList, {
        day: formatCalendarDate(moreProperties.day, timeZone),
        events,
        timeZone,
      }),
    [events, timeZone],
  );
  const renderAllDaySection = useCallback(
    (section: {
      days: Date[];
      segments: EventCalendarSegment<CalendarEventRecord>[];
    }) =>
      createElement(CalendarAllDay, {
        days: section.days,
        groupColors,
        grouping,
        mode: allDayMode,
        onModeChange: (mode) => {
          onAllDayModeChange?.(mode);
        },
        segments: section.segments,
        timeZone,
      }),
    [allDayMode, groupColors, grouping, onAllDayModeChange, timeZone],
  );
  const renderDayHeader = useCallback(
    (heading: { day: Date; view: string }) => {
      const day = formatCalendarDate(heading.day, timeZone);

      const isWeek = heading.view === "week";

      // The week's heading opens its day and the day's its week. No other heading is the app's.
      return onOpenDay !== undefined && (isWeek || heading.view === "day")
        ? createElement(
            CalendarDayLink,
            {
              // Fills the heading's own box, so the hover is as round as the box and no ellipse.
              className: "-mx-2 -my-0.5 block px-2 py-0.5",
              day,
              label: `Open ${day}`,
              level: isWeek ? "week" : "day",
              onOpen: () => {
                onOpenDay(isWeek ? "day" : "week", day);
              },
              onOpenDay,
            },
            formatDayHeading(heading.day, timeZone),
          )
        : undefined;
    },
    [onOpenDay, timeZone],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    renderAllDaySection,
    renderDayHeader,
    renderEvent,
    renderMoreContent,
  };
}
