import { createElement, useCallback } from "react";

import { EventCalendar } from "../../../components/events/event-calendar/event-calendar";
import { EventGroupCalendar } from "../../../components/events/event-group-calendar/event-group-calendar";
import { EventOverflowList } from "../../../components/events/event-overflow-list/event-overflow-list";
import { CalendarAllDay } from "../../../components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day";
import { TimeLabel } from "../../../components/time-labels/time-label/time-label";
import { useCalendarDays } from "../../query-data/use-calendar-days/use-calendar-days";
import { useCalendarFormat } from "../../query-data/use-calendar-format/use-calendar-format";
import { useWeekEdges } from "../use-week-edges/use-week-edges";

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
  const { expanded, groups, members, origins } = clustered;

  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();
  const { describeEvent, formatDayHeading } = useCalendarFormat();
  const { isEdgeId } = useWeekEdges();
  // A pill's label holds only title and time; its tags are spelled out inside.
  const renderEvent = useCallback(
    (eventProperties: EventCalendarRenderEventProps<CalendarEventRecord>) => {
      const { event, eventId } = eventProperties.occurrence;
      const group = groups.get(eventId);

      if (event.data === undefined) {
        return event.title;
      }

      // A cluster is a group's block; any other event is its own pill, marked when a long event's block.
      return group === undefined
        ? createElement(EventCalendar, {
            description: describeEvent(origins.get(eventId) ?? event.data),
            edge: isEdgeId(eventId) ? eventId.split(":")[1] : undefined,
            event: event.data,
            variant: "grid",
          })
        : createElement(EventGroupCalendar, {
            expanded: expanded.has(eventId),
            group,
            groupColors,
            grouping,
            members: members.get(eventId) ?? [],
            timeZone,
            variant: "block",
          });
    },
    [
      describeEvent,
      expanded,
      groupColors,
      groups,
      grouping,
      isEdgeId,
      members,
      origins,
      timeZone,
    ],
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
    [events, formatCalendarDate, timeZone],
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
            TimeLabel,
            {
              // Fills the heading's own box, so the hover is as round as the box and no ellipse.
              day,
              label: `Open ${day}`,
              labelClassName: "-mx-2 -my-0.5 block px-2 py-0.5",
              level: isWeek ? "week" : "day",
              opener: onOpenDay,
            },
            formatDayHeading(heading.day, timeZone),
          )
        : undefined;
    },
    [formatCalendarDate, formatDayHeading, onOpenDay, timeZone],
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
