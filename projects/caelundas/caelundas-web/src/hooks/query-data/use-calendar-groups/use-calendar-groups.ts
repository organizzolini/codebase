import { useCallback } from "react";

import { useEventGroupOrder } from "../../group-strip/use-event-group-order/use-event-group-order";

import { useGroupBuckets } from "./hooks/use-group-buckets/use-group-buckets";
import { useGroupOf } from "./hooks/use-group-of/use-group-of";
import { useGroupOrdering } from "./hooks/use-group-ordering/use-group-ordering";
import { useGroupSettings } from "./hooks/use-group-settings/use-group-settings";

import type {
  CalendarEventGroup,
  CalendarGroupBucket,
  CellGroupOrdering,
} from "../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type { UseCalendarGroupsResult } from "./use-calendar-groups.types";

// 🧩 Hook

/**
 * Splits events into groups by the first grouping level, and gives the root order, default test and group sorts.
 */
export function useCalendarGroups(): UseCalendarGroupsResult {
  // 🪝 Hooks
  const { compareNatural } = useEventGroupOrder();
  const { compareGroups, compareKeyedFirst, createBucket, getDominantColor } =
    useGroupBuckets({ compareNatural });
  const { getRootOrder, isDefaultGrouping, isPickingTags, toGroupSort } =
    useGroupSettings();
  const { createGroupOf, findDeepestKey, getPrimaryKey, getRootPlace } =
    useGroupOf();
  const { orderByAggregates } = useGroupOrdering();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Gathers each group's events, in tag order, the keyless group last.
   */
  const collectBuckets = useCallback(
    (
      events: readonly CalendarEventRecord[],
      options: Readonly<{
        grouping: readonly EventGroupLevelInput[];
        isSorted: boolean;
        level: number;
        roots: ReadonlyMap<string, number> | undefined;
      }>,
    ): CalendarGroupBucket[] => {
      const { grouping, isSorted, level, roots } = options;
      const isDefault = level === 0 && isDefaultGrouping(grouping);
      const groupOf = createGroupOf(grouping, roots, level);
      const ordering = isDefault ? roots : undefined;
      const picksTags = isPickingTags(grouping, level, isDefault);
      const buckets = new Map<string, CalendarGroupBucket>();

      for (const event of events) {
        const reference = groupOf(event);
        const key = picksTags
          ? findDeepestKey(event.groups[level])
          : getPrimaryKey(event, { level, roots: ordering });
        const bucket =
          buckets.get(reference.id) ??
          createBucket(reference, key, getRootPlace(key, ordering));

        bucket.events.push(event);
        buckets.set(reference.id, bucket);
      }

      // Under a sort the events came in the API's order, and so do their groups.
      return [...buckets.values()].toSorted(
        isSorted ? compareKeyedFirst : compareGroups,
      );
    },
    [
      compareGroups,
      compareKeyedFirst,
      createBucket,
      createGroupOf,
      findDeepestKey,
      getPrimaryKey,
      getRootPlace,
      isDefaultGrouping,
      isPickingTags,
    ],
  );

  /**
   * Splits events by the first grouping level, in tag order, keyless last.
   */
  const groupCalendarEvents = useCallback(
    (
      events: readonly CalendarEventRecord[],
      options: Readonly<
        Partial<CellGroupOrdering> & {
          colors?: ReadonlyMap<string, string> | undefined;
          grouping: readonly EventGroupLevelInput[];
          level?: number;
        }
      >,
    ): CalendarEventGroup[] => {
      const groups: CalendarEventGroup[] = [];

      for (const bucket of collectBuckets(events, {
        grouping: options.grouping,
        isSorted: options.isSorted === true,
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

      return orderByAggregates(groups, options.aggregates ?? []);
    },
    [collectBuckets, getDominantColor, orderByAggregates],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    createGroupOf,
    getRootOrder,
    groupCalendarEvents,
    isDefaultGrouping,
    toGroupSort,
  };
}
