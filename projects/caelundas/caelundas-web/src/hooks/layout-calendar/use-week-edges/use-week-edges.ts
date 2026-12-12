import { useCallback } from "react";

import {
  DAY_MILLISECONDS,
  EDGE_ID_PREFIX,
  MINUTE_MILLISECONDS,
} from "../../../components/layouts/layout-calendar/components/calendar-edges/calendar-edges.constants";
import { formatCalendarDate } from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";

import { useEdgeSpans } from "./hooks/use-edge-spans/use-edge-spans";

import type {
  EdgeBlocks,
  EdgeOptions,
} from "../../../components/layouts/layout-calendar/components/calendar-edges/calendar-edges.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseWeekEdgesResult } from "./use-week-edges.types";

// 🧩 Hook

/**
 * Gives the week edges functions.
 */
export function useWeekEdges(): UseWeekEdgesResult {
  // 🪝 Hooks
  const { getEndEdge, getMillisecondOfDay, getStartEdge } = useEdgeSpans();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * A block standing for a long event over a stretch inside one of its days.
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
   * The blocks one long event gets on the days shown.
   */
  const getEventBlocks = useCallback(
    (
      event: CalendarEventRecord,
      options: Readonly<EdgeOptions>,
    ): CalendarEventRecord[] => {
      const { firstDay, lastDay, timeZone } = options;
      const startDay = formatCalendarDate(event.start, timeZone);
      const endDay = formatCalendarDate(
        new Date(event.end.getTime() - 1),
        timeZone,
      );
      const blocks: CalendarEventRecord[] = [];

      if (startDay >= firstDay && startDay <= lastDay) {
        const into = getMillisecondOfDay(event.start, timeZone);

        blocks.push(createBlock(event, getStartEdge(event, into)));
      }

      if (endDay >= firstDay && endDay <= lastDay) {
        const last = new Date(event.end.getTime() - 1);
        const into = getMillisecondOfDay(last, timeZone) + 1;

        blocks.push(createBlock(event, getEndEdge(event, into)));
      }

      return blocks;
    },
    [createBlock, getEndEdge, getMillisecondOfDay, getStartEdge],
  );

  /**
   * Adds a block for each long event's start day, from its start to midnight, and its end day, from midnight to its end.
   */
  const addEdgeBlocks = useCallback(
    (
      events: readonly CalendarEventRecord[],
      options: Readonly<EdgeOptions>,
    ): EdgeBlocks => {
      const origins = new Map<string, CalendarEventRecord>();
      const blocks: CalendarEventRecord[] = [];

      for (const event of events) {
        if (event.end.getTime() - event.start.getTime() > DAY_MILLISECONDS) {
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
   * Whether an event id is a block marking where a long event starts or ends.
   */
  const isEdgeId = useCallback((id: string): boolean => {
    return id.startsWith(EDGE_ID_PREFIX);
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { addEdgeBlocks, isEdgeId };
}
