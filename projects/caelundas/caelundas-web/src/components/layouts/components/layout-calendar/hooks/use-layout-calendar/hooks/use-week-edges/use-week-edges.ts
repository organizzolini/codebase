import { useCallback } from "react";

import {
  addCalendarDays,
  formatCalendarDate,
} from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useCalendarDays } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";

import { useEdgeSpans } from "./hooks/use-edge-spans/use-edge-spans";
import {
  EDGE_ID_PREFIX,
  MINUTE_MILLISECONDS,
} from "./use-week-edges.constants";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type {
  EdgeBlocks,
  EdgeOptions,
  UseWeekEdgesResult,
} from "./use-week-edges.types";

// 🧩 Hook

/**
 * Adds blocks marking where an event over several days starts and ends, and tells those blocks' ids apart.
 */
export function useWeekEdges(): UseWeekEdgesResult {
  // 🪝 Hooks
  const { getZonedMidnight } = useCalendarDays();
  const { getEndEdge, getStartEdge } = useEdgeSpans(getZonedMidnight);

  // 🏗 Setup

  // 💪 Handlers
  /**
   * A block for an event's stretch inside one of its days.
   */
  const createBlock = useCallback(
    (
      event: CalendarEventRecord,
      edge: Readonly<{ end: Date; side: "end" | "start"; start: Date }>,
    ): CalendarEventRecord => {
      return {
        ...event,
        durationMinutes: Math.round(
          (edge.end.getTime() - edge.start.getTime()) / MINUTE_MILLISECONDS,
        ),
        end: edge.end,
        id: `${EDGE_ID_PREFIX}${edge.side}:${event.id}`,
        start: edge.start,
      };
    },
    [],
  );

  /**
   * Swaps each event crossing days for blocks on its shown end days.
   */
  const addEdgeBlocks = useCallback(
    (
      events: readonly CalendarEventRecord[],
      options: Readonly<EdgeOptions>,
    ): EdgeBlocks => {
      const { timeZone } = options;
      const origins = new Map<string, CalendarEventRecord>();
      const blocks: CalendarEventRecord[] = [];
      const kept: CalendarEventRecord[] = [];

      for (const event of events) {
        // An event with a date that is no time is left as it is, never thrown at.
        const isTime = Number.isFinite(
          event.end.getTime() - event.start.getTime(),
        );
        const startDay = isTime
          ? formatCalendarDate(event.start, timeZone)
          : "";
        // An event ending at a midnight is last on the day before, unless it has no length.
        const endDay = isTime
          ? formatCalendarDate(
              new Date(
                Math.max(event.start.getTime(), event.end.getTime() - 1),
              ),
              timeZone,
            )
          : "";

        // Only an event of one day is drawn whole: any other would repeat its blocks.
        if (startDay === endDay) {
          kept.push(event);
        } else {
          const edges = [
            ...(isShown(startDay, options)
              ? [getStartEdge(event, timeZone, addCalendarDays(startDay, 1))]
              : []),
            ...(isShown(endDay, options)
              ? [getEndEdge(event, timeZone, endDay)]
              : []),
          ];

          for (const edge of edges) {
            const block = createBlock(event, edge);

            blocks.push(block);
            origins.set(block.id, event);
          }
        }
      }

      return { blocks, kept, origins };
    },
    [createBlock, getEndEdge, getStartEdge],
  );

  /**
   * Whether an id marks where a long event starts or ends.
   */
  const isEdgeId = useCallback((id: string): boolean => {
    return id.startsWith(EDGE_ID_PREFIX);
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { addEdgeBlocks, isEdgeId };
}

// 🔏 Private Functions

/**
 * Whether a day is among the view's days.
 */
function isShown(day: string, options: Readonly<EdgeOptions>): boolean {
  return day >= options.firstDay && day <= options.lastDay;
}
