import { useMemo } from "react";

import { useGroupSort } from "../use-group-sort/use-group-sort";

import { useGroupBuckets } from "./hooks/use-group-buckets/use-group-buckets";
import { useGroupKeys } from "./hooks/use-group-keys/use-group-keys";

import type {
  CalendarEventGroup,
  CalendarGroupSort,
} from "../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type {
  CalendarEventRecord,
  EventFacet,
} from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGrouping } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseCalendarGroupsResult } from "./use-calendar-groups.types";

// 🧩 Hook

/**
 * Splits events into groups by a grouping.
 */
export function useCalendarGroups(): UseCalendarGroupsResult {
  // 🪝 Hooks
  const { collectBuckets, createGroupOf } = useGroupBuckets();
  const { getDominantColor } = useGroupKeys();

  const { sortCalendarGroups } = useGroupSort();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const getRootOrder = (
      facets: readonly EventFacet[],
    ): Map<string, number> => {
      const order = new Map<string, number>();

      for (const [index, facet] of facets.entries()) {
        order.set(
          facet.name,
          facet.isDefaultGroup === false ? facets.length + index : index,
        );
      }

      return order;
    };
    const groupCalendarEvents = (
      events: readonly CalendarEventRecord[],
      options: Readonly<
        Partial<CalendarGroupSort> & {
          colors?: ReadonlyMap<string, string> | undefined;
          grouping: EventGrouping;
          level?: number;
        }
      >,
    ): CalendarEventGroup[] => {
      const groups: CalendarEventGroup[] = [];

      for (const bucket of collectBuckets(events, {
        grouping: options.grouping,
        level: options.level ?? 0,
        roots: options.roots,
      })) {
        const { key } = bucket.ref;

        groups.push({
          ...bucket.ref,
          color:
            (key === null ? undefined : options.colors?.get(key)) ??
            getDominantColor(bucket.events),
          events: bucket.events,
          rank: bucket.rank,
        });
      }

      return sortCalendarGroups(groups, options.sorts, options.ranks);
    };

    return { createGroupOf, getRootOrder, groupCalendarEvents };
  }, [collectBuckets, createGroupOf, getDominantColor, sortCalendarGroups]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
