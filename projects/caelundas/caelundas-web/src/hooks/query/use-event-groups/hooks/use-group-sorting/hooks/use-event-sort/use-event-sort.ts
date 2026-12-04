import { useMemo } from "react";

import { TAG_FIELD_PREFIX } from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.constants";
import {
  PATH_SEPARATOR,
  SORT_SIGNS,
} from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.constants";

import type {
  CalendarEventRecord,
  EventFacet,
} from "../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  GroupSort,
  TagRanks,
} from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type {
  UseEventSortProperties,
  UseEventSortResult,
} from "./use-event-sort.types";

// 🧩 Hook

/**
 * Sorts a group's events and ranks its tags.
 */
export function useEventSort(
  properties: Readonly<UseEventSortProperties>,
): UseEventSortResult {
  // 🪝 Hooks
  const { compareEvents, isEventSort, rankEvents } = properties;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * How tags rank when sorting by a tag: each tag's tree-order place.
     */
    const createTagRanks = (facets: readonly EventFacet[]): TagRanks => {
      const prefixes = new Map<string, string>();
      const ranks = new Map<string, number>();
      let rank = 0;

      // Loops rather than mapping callbacks keep the call stacks shallow.
      for (const facet of facets) {
        prefixes.set(
          `${TAG_FIELD_PREFIX}${facet.id}`,
          `${facet.name}${PATH_SEPARATOR}`,
        );

        for (const value of facet.values) {
          ranks.set(value.id, rank);
          prefixes.set(
            value.id,
            `${facet.name}${PATH_SEPARATOR}${value.path}${PATH_SEPARATOR}`,
          );
          rank += 1;
        }
      }

      return { prefixes, ranks };
    };
    /**
     * The events ordered by the sorts, later ones breaking ties.
     */
    const sortGroupEvents = (
      events: readonly CalendarEventRecord[],
      sorts: readonly GroupSort[] | undefined,
      ranks: TagRanks | undefined,
    ): CalendarEventRecord[] => {
      const applicable: GroupSort[] = [];

      // Loops rather than callbacks keep the call stacks shallow.
      for (const sort of sorts ?? []) {
        if (isEventSort(sort.key)) {
          applicable.push(sort);
        }
      }

      if (applicable.length === 0) {
        return [...events];
      }

      // The tags' places are read once for all the events, so comparing two of them calls nothing deeper.
      const places = new Map<GroupSort, Map<CalendarEventRecord, number>>();

      for (const sort of applicable) {
        if (sort.key === "tag" && ranks !== undefined) {
          places.set(sort, rankEvents(events, sort, ranks));
        }
      }

      const compare = (
        left: CalendarEventRecord,
        right: CalendarEventRecord,
      ): number => {
        for (const sort of applicable) {
          const order =
            SORT_SIGNS[sort.direction] *
            compareEvents(sort, [left, right], places);

          if (order !== 0) {
            return order;
          }
        }

        return 0;
      };

      return events.toSorted(compare);
    };
    /**
     * The events by start, then by the sorts.
     */
    const sortListedEvents = (
      events: readonly CalendarEventRecord[],
      sorts: readonly GroupSort[] | undefined,
      ranks: TagRanks | undefined,
    ): CalendarEventRecord[] => {
      return sortGroupEvents(
        events.toSorted(
          (left, right) => left.start.getTime() - right.start.getTime(),
        ),
        sorts,
        ranks,
      );
    };

    return { createTagRanks, sortGroupEvents, sortListedEvents };
  }, [isEventSort, rankEvents, compareEvents]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
