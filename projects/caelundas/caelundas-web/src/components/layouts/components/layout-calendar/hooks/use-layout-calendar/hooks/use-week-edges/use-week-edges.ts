import { useCallback } from "react";

import {
  OPEN_END,
  OPEN_START,
} from "../../../../../../../calendar-frame/events-api.constants";
import { formatCalendarDate } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";

import { useEdgeSpans } from "./hooks/use-edge-spans/use-edge-spans";
import {
  DAY_MILLISECONDS,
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
 * Adds blocks marking where a long event starts and ends, and tells those blocks' ids apart.
 */
export function useWeekEdges(): UseWeekEdgesResult {
  // 🪝 Hooks
  const { getEndEdge, getMillisecondOfDay, getStartEdge } = useEdgeSpans();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * A block for a long event's stretch inside one day.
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
   * The blocks one long event gets on the days shown: none for an open edge.
   */
  const getEventBlocks = useCallback(
    (
      event: CalendarEventRecord,
      options: Readonly<EdgeOptions>,
    ): CalendarEventRecord[] => {
      const { firstDay, lastDay, timeZone } = options;
      const blocks: CalendarEventRecord[] = [];

      if (event.start !== null) {
        const startDay = formatCalendarDate(event.start, timeZone);

        if (startDay >= firstDay && startDay <= lastDay) {
          const into = getMillisecondOfDay(event.start, timeZone);

          blocks.push(createBlock(event, getStartEdge(event.start, into)));
        }
      }

      if (event.end !== null) {
        const last = new Date(event.end.getTime() - 1);
        const endDay = formatCalendarDate(last, timeZone);

        if (endDay >= firstDay && endDay <= lastDay) {
          const into = getMillisecondOfDay(last, timeZone) + 1;

          blocks.push(createBlock(event, getEndEdge(event.end, into)));
        }
      }

      return blocks;
    },
    [createBlock, getEndEdge, getMillisecondOfDay, getStartEdge],
  );

  /**
   * Adds blocks for each long event's start day and end day.
   */
  const addEdgeBlocks = useCallback(
    (
      events: readonly CalendarEventRecord[],
      options: Readonly<EdgeOptions>,
    ): EdgeBlocks => {
      const origins = new Map<string, CalendarEventRecord>();
      const blocks: CalendarEventRecord[] = [];

      for (const event of events) {
        const length =
          (event.end ?? OPEN_END).getTime() -
          (event.start ?? OPEN_START).getTime();

        if (length > DAY_MILLISECONDS) {
          for (const block of getEventBlocks(event, options)) {
            blocks.push(block);
            origins.set(block.id, event);
          }
        }
      }

      return { blocks, origins };
    },
    [getEventBlocks],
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
