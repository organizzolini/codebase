import { useCallback } from "react";

import {
  OPEN_END,
  OPEN_START,
} from "../../../../../../../calendar-frame/events-api.constants";
import {
  addCalendarDays,
  formatCalendarDate,
  toLastInstant,
} from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useCalendarDays } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";

import { useEdgeSpans } from "./hooks/use-edge-spans/use-edge-spans";
import {
  EDGE_ID_PREFIX,
  MINUTE_MILLISECONDS,
} from "./use-week-edges.constants";

import type {
  CalendarEventRecord,
  DateSpan,
} from "../../../../../../../calendar-frame/events-api.types";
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
   * Swaps each event crossing days for blocks on its shown end days, none for an open edge.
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
        const span = toSpan(event);
        // An event with a date that is no time is left as it is, never thrown at.
        const [startDay, endDay] = Number.isFinite(
          span.end.getTime() - span.start.getTime(),
        )
          ? [
              formatCalendarDate(span.start, timeZone),
              formatCalendarDate(toLastInstant(event), timeZone),
            ]
          : ["", ""];

        // Only an event of one day is drawn whole: any other would repeat its blocks.
        if (startDay === endDay) {
          kept.push(event);
        } else {
          const edges = [
            ...(isShown(event.start, startDay, options)
              ? [getStartEdge(span, timeZone, addCalendarDays(startDay, 1))]
              : []),
            ...(isShown(event.end, endDay, options)
              ? [getEndEdge(span, timeZone, endDay)]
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
 * Whether an edge is a real date on one of the view's days.
 */
function isShown(
  edge: Date | null,
  day: string,
  options: Readonly<EdgeOptions>,
): boolean {
  return edge !== null && day >= options.firstDay && day <= options.lastDay;
}

/**
 * An event's span, an open edge reaching the end of the data.
 */
function toSpan({ end, start }: Readonly<CalendarEventRecord>): DateSpan {
  return { end: end ?? OPEN_END, start: start ?? OPEN_START };
}
