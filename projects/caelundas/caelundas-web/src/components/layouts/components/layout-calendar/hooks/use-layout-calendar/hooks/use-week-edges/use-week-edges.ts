import { useCallback } from "react";

import {
  addCalendarDays,
  formatCalendarDate,
  toLastInstant,
} from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useCalendarDays } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { MINUTE_MILLISECONDS } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-event-format/calendar-format.constants";

import { useEdgeSpans } from "./hooks/use-edge-spans/use-edge-spans";
import { EDGE_ID_PREFIX } from "./use-week-edges.constants";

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
   * A block for an event's part inside one of its days.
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
        const endDay = isTime
          ? formatCalendarDate(toLastInstant(event), timeZone)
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
