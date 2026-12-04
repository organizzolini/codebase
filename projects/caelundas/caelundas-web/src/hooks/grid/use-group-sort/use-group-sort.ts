import { useMemo } from "react";

import { EVENT_SORT_KEYS } from "../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups-sort.constants";
import { SORT_SIGNS } from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.constants";
import { useGroupNames } from "../../query/use-event-groups/hooks/use-group-names/use-group-names";

import { useGroupMeasure } from "./hooks/use-group-measure/use-group-measure";

import type {
  CalendarEventGroup,
  MeasuredGroup,
} from "../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  GroupSort,
  GroupSortKey,
  TagRanks,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseGroupSortResult } from "./use-group-sort.types";

// 🧩 Hook

/**
 * Orders groups and their events by sorts.
 */
export function useGroupSort(): UseGroupSortResult {
  // 🪝 Hooks
  const { compareNatural } = useGroupNames();

  const { listApplicableSorts, measureGroup, numberTexts } = useGroupMeasure({
    compareNatural,
  });

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Compares two group values, nulls last. */
    const compareValues = (
      sorts: readonly GroupSort[],
      left: readonly (number | string)[],
      right: readonly (number | string)[],
    ): number => {
      for (const [index, sort] of sorts.entries()) {
        const difference = Number(left[index]) - Number(right[index]);

        if (difference !== 0) {
          return SORT_SIGNS[sort.direction] * difference;
        }
      }

      return 0;
    };
    /** Orders a group's events by its sort. */
    const orderEvents = (
      events: readonly CalendarEventRecord[],
      sorts: readonly GroupSort[],
    ): CalendarEventRecord[] => {
      const applicable: GroupSort[] = [];

      for (const sort of sorts) {
        if (EVENT_SORT_KEYS.has(sort.key)) {
          applicable.push(sort);
        }
      }

      return events.toSorted((left, right) => {
        for (const sort of applicable) {
          const differences: Record<GroupSortKey, number> = {
            count: 0,
            duration: left.durationMinutes - right.durationMinutes,
            end: left.end.getTime() - right.end.getTime(),
            first: 0,
            metric: 0,
            name: left.name.localeCompare(right.name, undefined, {
              numeric: true,
            }),
            order: 0,
            start: left.start.getTime() - right.start.getTime(),
            tag: 0,
          };
          const difference = SORT_SIGNS[sort.direction] * differences[sort.key];

          if (difference !== 0) {
            return difference;
          }
        }

        return 0;
      });
    };
    const sortCalendarGroups = (
      groups: readonly CalendarEventGroup[],
      sorts: readonly GroupSort[] | undefined,
      ranks: TagRanks | undefined,
    ): CalendarEventGroup[] => {
      const applicable = listApplicableSorts(sorts);

      if (applicable.length === 0) {
        return [...groups];
      }

      // Measured once per group, so comparing two of them calls nothing deeper.
      const rows: MeasuredGroup[] = [];

      for (const group of groups) {
        const values: (number | string)[] = [];

        for (const sort of applicable) {
          values.push(measureGroup(group, sort, ranks));
        }

        rows.push({ group, values });
      }

      numberTexts(rows, applicable.length);

      const sorted: CalendarEventGroup[] = [];

      for (const { group } of rows.toSorted((left, right) =>
        compareValues(applicable, left.values, right.values),
      )) {
        sorted.push({
          ...group,
          events: orderEvents(group.events, applicable),
        });
      }

      return sorted;
    };

    return { sortCalendarGroups };
  }, [listApplicableSorts, measureGroup, numberTexts]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
