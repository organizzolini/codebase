import { useCallback, useMemo } from "react";

import {
  BLOCK_MAXIMUM_MINUTES,
  CARD_MINIMUM_MINUTES,
  HEADER_MINUTES,
} from "../../../../../components/event-groups/event-group-calendar/event-group-calendar.constants";
import {
  isOpenAt,
  toPlace,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-search/open-places.utilities";

import type { Span } from "../../../../../components/event-groups/event-group-calendar/event-group-calendar.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  UseOpenBlocksProperties,
  UseOpenBlocksResult,
} from "./use-open-blocks.types";
import type { EventCalendarOccurrence } from "@codebase/presentation";

// 🧩 Hook

/**
 * Reads which blocks are open from the calendar's open groups, and grows each open block to fit its cards.
 */
export function useOpenBlocks(
  properties: Readonly<UseOpenBlocksProperties>,
): UseOpenBlocksResult {
  const { events, groups, levels, members, opening, placeSpans } = properties;
  const { expanded: openGroups, toggle } = opening;

  // 🪝 Hooks
  const places = useMemo(() => {
    const named = new Map<string, { groupId: string; place: string }>();

    // A block is named by its first event, as its own id is.
    for (const [id, group] of groups) {
      named.set(id, {
        groupId: group.id,
        place: toPlace("block", members.get(id)?.[0]?.id ?? id),
      });
    }

    return named;
  }, [groups, members]);
  const expanded = useMemo(() => {
    const open = new Set<string>();

    for (const [id, { groupId, place }] of places) {
      if (isOpenAt(openGroups, place, groupId)) {
        open.add(id);
      }
    }

    return open;
  }, [openGroups, places]);

  // 🏗 Setup
  /**
   * Minutes an open block needs: header plus events in lanes, capped.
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
      const block = places.get(occurrence.eventId);

      if (block !== undefined) {
        toggle(block.place, block.groupId);
      }
    },
    [places, toggle],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { expanded, handleEventClick, shown };
}
