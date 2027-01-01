import { createElement, useCallback } from "react";

import { useEventFormat } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-event-format/use-event-format";
import { EventCalendar } from "../../../../components/event-calendar/event-calendar";
import { useWeekEdges } from "../use-week-edges/use-week-edges";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type {
  UseCalendarGridRenderersProperties,
  UseCalendarGridRenderersResult,
} from "./use-calendar-grid-renderers.types";
import type { EventCalendarRenderEventProps } from "@codebase/presentation";

// 🧩 Hook

/**
 * Makes the function the event calendar draws its events with.
 */
export function useCalendarGridRenderers(
  properties: Readonly<UseCalendarGridRenderersProperties>,
): UseCalendarGridRenderersResult {
  const { origins } = properties;

  // 🪝 Hooks
  const { describeEvent } = useEventFormat();
  const { isEdgeId } = useWeekEdges();
  // A pill's label holds only title and time; its attributes are spelled out inside.
  const renderEvent = useCallback(
    (eventProperties: EventCalendarRenderEventProps<CalendarEventRecord>) => {
      const { event, eventId } = eventProperties.occurrence;

      if (event.data === undefined) {
        return event.title;
      }

      // A long event's block is marked with the end it is of.
      return createElement(EventCalendar, {
        drawing: {
          description: describeEvent(origins.get(eventId) ?? event.data),
          edge: isEdgeId(eventId) ? eventId.split(":")[1] : undefined,
          variant: "grid",
        },
        event: event.data,
      });
    },
    [describeEvent, isEdgeId, origins],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { renderEvent };
}
