import { useMemo } from "react";

import {
  DAY_MILLISECONDS,
  EDGE_ID_PREFIX,
} from "../../../components/calendar-display/events-calendar/components/calendar-grid/components/calendar-edges/calendar-edges.constants";
import { formatCalendarDate } from "../../../components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities";

import { useEdgeSpans } from "./hooks/use-edge-spans/use-edge-spans";

import type {
  EdgeBlocks,
  EdgeOptions,
} from "../../../components/calendar-display/events-calendar/components/calendar-grid/components/calendar-edges/calendar-edges.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { UseEdgeBlocksResult } from "./use-edge-blocks.types";

// 🧩 Hook

/**
 * Adds blocks marking where a long event starts and ends.
 */
export function useEdgeBlocks(): UseEdgeBlocksResult {
  // 🪝 Hooks
  const { createBlock, getEndEdge, getMillisecondOfDay, getStartEdge } =
    useEdgeSpans();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The blocks one long event gets on the days shown.
     */
    const getEventBlocks = (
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
    };
    const addEdgeBlocks = (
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
    };
    const isEdgeId = (id: string): boolean => {
      return id.startsWith(EDGE_ID_PREFIX);
    };

    return { addEdgeBlocks, isEdgeId };
  }, [
    getMillisecondOfDay,
    createBlock,
    getStartEdge,
    getEndEdge,
    formatCalendarDate,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
