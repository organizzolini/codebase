import { useMemo } from "react";

import type { CalendarEventRecord } from "../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupNode } from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  GroupSort,
  GroupSortKey,
  TagRanks,
} from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseEventCompareResult } from "./use-event-compare.types";

// 🧩 Hook

/**
 * Ranks and compares events by the sort a group asks for.
 */
export function useEventCompare(): UseEventCompareResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Whether a key orders the events within a group.
     */
    const isEventSort = (key: GroupSortKey): boolean => {
      return (
        key === "duration" ||
        key === "end" ||
        key === "name" ||
        key === "start" ||
        key === "tag"
      );
    };
    /**
     * Where each event falls when sorted by a tag.
     */
    const rankEvents = (
      events: readonly CalendarEventRecord[],
      sort: GroupSort,
      ranks: TagRanks,
    ): Map<CalendarEventRecord, number> => {
      const places = new Map<CalendarEventRecord, number>();
      const prefix = ranks.prefixes.get(sort.tag ?? "");

      for (const event of events) {
        let lowest = Number.MAX_SAFE_INTEGER;

        for (const tag of event.tags) {
          if (prefix !== undefined && tag.path.startsWith(prefix)) {
            lowest = Math.min(lowest, ranks.ranks.get(tag.id) ?? lowest);
          }
        }

        places.set(event, lowest);
      }

      return places;
    };
    /**
     * How two events order by where the tag they carry falls.
     */
    const compareTagPlaces = (
      places: ReadonlyMap<CalendarEventRecord, number> | undefined,
      pair: readonly [CalendarEventRecord, CalendarEventRecord],
    ): number => {
      const [left, right] = pair;

      return (
        (places?.get(left) ?? Number.MAX_SAFE_INTEGER) -
        (places?.get(right) ?? Number.MAX_SAFE_INTEGER)
      );
    };
    /**
     * How two events order under a sort: by name, start, end, duration.
     */
    const compareEvents = (
      sort: GroupSort,
      pair: readonly [CalendarEventRecord, CalendarEventRecord],
      places: ReadonlyMap<GroupSort, ReadonlyMap<CalendarEventRecord, number>>,
    ): number => {
      const [left, right] = pair;

      if (sort.key === "name") {
        return left.name.localeCompare(right.name, undefined, {
          numeric: true,
        });
      }

      const differences: Partial<Record<GroupSortKey, number>> = {
        duration: left.durationMinutes - right.durationMinutes,
        end: left.end.getTime() - right.end.getTime(),
        start: left.start.getTime() - right.start.getTime(),
      };

      return differences[sort.key] ?? compareTagPlaces(places.get(sort), pair);
    };

    /**
     * The number a group's events give for a key of their spans.
     */
    const measureSpan = (
      key: GroupSortKey,
      events: readonly CalendarEventRecord[],
    ): number => {
      if (key === "duration") {
        return events.reduce((sum, event) => sum + event.durationMinutes, 0);
      }

      return key === "end"
        ? events.reduce(
            (first, event) => Math.min(first, event.end.getTime()),
            events[0]?.end.getTime() ?? 0,
          )
        : 0;
    };
    /**
     * A group's number for a sort key: its event count.
     */
    const measureGroup = (key: GroupSortKey, node: EventGroupNode): number => {
      if (key === "count") {
        return node.count;
      }

      if (key === "first" || key === "start") {
        return node.events[0]?.start.getTime() ?? 0;
      }

      return measureSpan(key, node.events);
    };

    return { compareEvents, isEventSort, measureGroup, rankEvents };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
