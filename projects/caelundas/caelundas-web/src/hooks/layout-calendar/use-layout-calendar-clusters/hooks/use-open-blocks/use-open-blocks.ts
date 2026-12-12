import { useCallback, useMemo, useState } from "react";

import {
  BLOCK_MAXIMUM_MINUTES,
  CARD_MINIMUM_MINUTES,
  HEADER_MINUTES,
} from "../../../../../components/event-groups/event-group-calendar/event-group-calendar.constants";
import { CLUSTER_ID_PREFIX } from "../../../../events/use-event-label/use-event-label.constants";

import type { Span } from "../../../../../components/event-groups/event-group-calendar/event-group-calendar.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  UseOpenBlocksProperties,
  UseOpenBlocksResult,
} from "./use-open-blocks.types";
import type { EventCalendarOccurrence } from "@codebase/presentation";

// 🧩 Hook

/**
 * Holds which clusters are open, and grows each open block to fit its cards.
 */
export function useOpenBlocks(
  properties: Readonly<UseOpenBlocksProperties>,
): UseOpenBlocksResult {
  const { events, levels, members, placeSpans } = properties;

  // 🪝 Hooks
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());

  // 🏗 Setup
  /**
   * The minutes an open block needs: its header and the room its events take laid out in lanes, never past the cap.
   */
  const getOpenBlockMinutes = useCallback(
    (behind: readonly Span[], extraHeaders: number): number =>
      Math.min(
        HEADER_MINUTES * (1 + extraHeaders) +
          placeSpans(behind, CARD_MINIMUM_MINUTES).minutes,
        BLOCK_MAXIMUM_MINUTES,
      ),
    [placeSpans],
  );
  const shown = useMemo(() => {
    const open: CalendarEventRecord[] = [];

    for (const event of events) {
      const behind = expanded.has(event.id) ? members.get(event.id) : undefined;
      const needed =
        behind === undefined
          ? 0
          : event.start.getTime() +
            getOpenBlockMinutes(behind, levels) * 60_000;

      open.push(
        needed > event.end.getTime()
          ? { ...event, end: new Date(needed) }
          : event,
      );
    }

    return open;
  }, [events, expanded, getOpenBlockMinutes, levels, members]);

  // 💪 Handlers
  const handleEventClick = useCallback(
    (occurrence: EventCalendarOccurrence) => {
      if (occurrence.eventId.startsWith(CLUSTER_ID_PREFIX)) {
        // The open clusters with one more opened, or closed when it was open.
        setExpanded((previous) => {
          const next = new Set(previous);

          if (!next.delete(occurrence.eventId)) {
            next.add(occurrence.eventId);
          }

          return next;
        });
      }
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { expanded, handleEventClick, shown };
}
