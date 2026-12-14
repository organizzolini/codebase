import { createElement, useCallback } from "react";

import { EventGroupCalendar } from "../../../../../components/event-groups/event-group-calendar/event-group-calendar";
import { EventCalendar } from "../../../../../components/events/event-calendar/event-calendar";
import { TimeLabel } from "../../../../../components/time-labels/time-label/time-label";
import { useCalendarDays } from "../../../../query-data/use-calendar-days/use-calendar-days";
import { useCalendarFormat } from "../../../../query-data/use-calendar-format/use-calendar-format";
import { useWeekEdges } from "../../../use-week-edges/use-week-edges";

import { useGridSections } from "./hooks/use-grid-sections/use-grid-sections";

import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  UseCalendarGridRenderersProperties,
  UseCalendarGridRenderersResult,
} from "./use-calendar-grid-renderers.types";
import type { EventCalendarRenderEventProps } from "@codebase/presentation";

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
    fields,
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
  const { renderAllDaySection, renderMoreContent } = useGridSections({
    allDayMode,
    events,
    groupColors,
    onAllDayModeChange,
    timeZone,
  });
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
            drawing: {
              description: describeEvent(origins.get(eventId) ?? event.data),
              edge: isEdgeId(eventId) ? eventId.split(":")[1] : undefined,
              variant: "grid",
            },
            event: event.data,
          })
        : createElement(EventGroupCalendar, {
            drawing: {
              expanded: expanded.has(eventId),
              fields,
              group,
              groupColors,
              grouping,
              members: members.get(eventId) ?? [],
              timeZone,
              variant: "block",
            },
          });
    },
    [
      describeEvent,
      expanded,
      fields,
      groupColors,
      groups,
      grouping,
      isEdgeId,
      members,
      origins,
      timeZone,
    ],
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
