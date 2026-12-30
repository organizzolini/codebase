import { useCallback, useMemo } from "react";

import { useOpenPlaces } from "../../../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places";
import { isOpenAt } from "../../../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";
import {
  BLOCK_MAXIMUM_MINUTES,
  CARD_MINIMUM_MINUTES,
  HEADER_MINUTES,
} from "../../../../../../components/event-group-calendar/event-group-calendar.constants";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { Span } from "../../../../../../components/event-group-calendar/event-group-calendar.types";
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
  const { events, facets, groups, members, opening, placeSpans } = properties;
  const { expanded: openGroups, toggle } = opening;

  // 🪝 Hooks
  const { toBlockPlace } = useOpenPlaces();
  const places = useMemo(() => {
    const named = new Map<string, { groupId: string; place: string }>();

    // A block is named by its first event, as its own id is.
    for (const [id, group] of groups) {
      named.set(id, {
        groupId: group.id,
        place: toBlockPlace(members.get(id)),
      });
    }

    return named;
  }, [groups, members, toBlockPlace]);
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
            getOpenBlockMinutes(behind, facets) * 60_000;

      open.push(
        needed > event.end.getTime()
          ? { ...event, end: new Date(needed) }
          : event,
      );
    }

    return open;
  }, [events, expanded, getOpenBlockMinutes, facets, members]);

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
