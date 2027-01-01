import { useMemo } from "react";

import { isHourLayout } from "../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import { useWeekEdges } from "../use-week-edges/use-week-edges";

import { useCalendarLoader } from "./hooks/use-calendar-loader/use-calendar-loader";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type {
  UseEventCalendarEventsProperties,
  UseEventCalendarEventsResult,
} from "./use-event-calendar-events.types";
import type { CalendarEvent } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the blocks the hours draw, none in a layout without hours; a long event's blocks hold the event.
 */
export function useEventCalendarEvents(
  properties: Readonly<UseEventCalendarEventsProperties>,
): UseEventCalendarEventsResult {
  const {
    days: [firstDay, lastDay],
    events,
    layout,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { addEdgeBlocks } = useWeekEdges();
  const { toCalendarEvent } = useCalendarLoader();

  // 🏗 Setup
  const isHours = isHourLayout(layout);
  const { kept, origins, ...edges } = useMemo(
    () => addEdgeBlocks(isHours ? events : [], { firstDay, lastDay, timeZone }),
    [addEdgeBlocks, events, firstDay, isHours, lastDay, timeZone],
  );
  const blocks = useMemo(() => {
    const drawn: CalendarEvent<CalendarEventRecord>[] = [];

    for (const event of [...kept, ...edges.blocks]) {
      drawn.push({
        ...toCalendarEvent(event),
        data: origins.get(event.id) ?? event,
      });
    }

    return drawn;
  }, [edges.blocks, kept, origins, toCalendarEvent]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { blocks, origins };
}
