import { createElement, useCallback } from "react";

import { useEventFormat } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-event-format/use-event-format";
import { EventCalendar } from "../../../../components/event-calendar/event-calendar";
import { EventGroupCalendar } from "../../../../components/event-group-calendar/event-group-calendar";
import { useWeekEdges } from "../use-week-edges/use-week-edges";

import { useDayHeadings } from "./hooks/use-day-headings/use-day-headings";
import { useGridSections } from "./hooks/use-grid-sections/use-grid-sections";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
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
    layout,
    onAllDayModeChange,
    onOpenDay,
    timeZone,
  } = properties;
  const { expanded, groups, members, origins } = clustered;

  // 🪝 Hooks
  const { describeEvent } = useEventFormat();
  const { isEdgeId } = useWeekEdges();
  const { changeRowMode, getDayMode, renderDayHeader } = useDayHeadings({
    allDayMode,
    layout,
    onAllDayModeChange,
    onOpenDay,
    timeZone,
  });
  const { renderAllDaySection, renderMoreContent } = useGridSections({
    allDayMode,
    events,
    getDayMode,
    groupColors,
    onAllDayModeChange: changeRowMode,
    onOpenDay,
    timeZone,
  });
  // A pill's label holds only title and time; its attributes are spelled out inside.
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
