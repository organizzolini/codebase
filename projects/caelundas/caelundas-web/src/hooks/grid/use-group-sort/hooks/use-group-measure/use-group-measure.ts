import { useMemo } from "react";

import { compareNatural } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/components/event-group-order/event-group-order.utilities";

import type {
  CalendarEventGroup,
  MeasuredGroup,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type {
  GroupSort,
  GroupSortKey,
  TagRanks,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseGroupMeasureResult } from "./use-group-measure.types";

// 🧩 Hook

/**
 * Measures groups under the sorts that apply.
 */
export function useGroupMeasure(): UseGroupMeasureResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Finds where a tag sits among its siblings. */
    const getTagPlace = (
      group: CalendarEventGroup,
      sort: GroupSort,
      ranks: TagRanks | undefined,
    ): number => {
      const prefix = ranks?.prefixes.get(sort.tag ?? "");
      const places = group.events
        .flatMap((event) => event.tags)
        .filter((tag) => prefix !== undefined && tag.path.startsWith(prefix))
        .map((tag) => ranks?.ranks.get(tag.id) ?? Number.MAX_SAFE_INTEGER);

      return Math.min(Number.MAX_SAFE_INTEGER, ...places);
    };
    const listApplicableSorts = (
      sorts: readonly GroupSort[] | undefined,
    ): GroupSort[] => {
      const applicable: GroupSort[] = [];

      for (const sort of sorts ?? []) {
        if (sort.key !== "metric") {
          applicable.push(sort);
        }
      }

      return applicable;
    };
    const measureGroup = (
      group: CalendarEventGroup,
      sort: GroupSort,
      ranks: TagRanks | undefined,
    ): number | string => {
      const { events } = group;
      const starts = events.map((event) => event.start.getTime());
      const measures: Record<GroupSortKey, () => number | string> = {
        count: () => events.length,
        duration: () =>
          events.reduce((sum, event) => sum + event.durationMinutes, 0),
        end: () => Math.min(...events.map((event) => event.end.getTime())),
        first: () => Math.min(...starts),
        metric: () => 0,
        name: () => group.label,
        order: () => group.rank,
        start: () => Math.min(...starts),
        tag: () => getTagPlace(group, sort, ranks),
      };

      return measures[sort.key]();
    };
    const numberTexts = (
      rows: readonly MeasuredGroup[],
      width: number,
    ): void => {
      for (let index = 0; index < width; index += 1) {
        const texts = new Set<string>();

        for (const { values } of rows) {
          const value = values[index];

          if (typeof value === "string") {
            texts.add(value);
          }
        }

        const ordered = [...texts].toSorted(compareNatural);

        for (const { values } of rows) {
          const value = values[index];

          if (typeof value === "string") {
            values[index] = ordered.indexOf(value);
          }
        }
      }
    };

    return { listApplicableSorts, measureGroup, numberTexts };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
