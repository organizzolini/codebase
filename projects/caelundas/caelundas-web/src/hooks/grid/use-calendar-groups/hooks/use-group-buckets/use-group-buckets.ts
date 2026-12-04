import { useMemo } from "react";

import {
  NO_GROUP_ID,
  NO_GROUP_LABEL,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.constants";
import { ALL_TAGS_FIELD } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.constants";
import { useGroupNames } from "../../../../query/use-event-groups/hooks/use-group-names/use-group-names";
import { useDefaultGrouping } from "../../../use-default-grouping/use-default-grouping";
import { useGroupKeys } from "../use-group-keys/use-group-keys";

import type {
  CalendarGroupBucket,
  CalendarGroupReference,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type {
  CalendarEventGroupKey,
  CalendarEventRecord,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGrouping } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseGroupBucketsResult } from "./use-group-buckets.types";

// 🧩 Hook

/**
 * Gathers the events of each group in tag order.
 */
export function useGroupBuckets(): UseGroupBucketsResult {
  // 🪝 Hooks
  const { isDefaultGrouping } = useDefaultGrouping();

  const { compareNatural } = useGroupNames();

  const { getPrimaryKey, getRootPlace } = useGroupKeys();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const createGroupOf = (
      grouping: EventGrouping,
      roots?: ReadonlyMap<string, number>,
      level = 0,
    ): ((event: CalendarEventRecord) => CalendarGroupReference) => {
      const first = grouping[level];
      // Read here rather than by isDefaultGrouping, which would add a frame to every stack beneath.
      const isDefault =
        first?.field === ALL_TAGS_FIELD && first.depth === undefined;
      const picksTags = !isDefault && first?.tags !== undefined;

      return (event) => {
        const key = getPrimaryKey(event, {
          isDefault,
          level,
          picksTags,
          roots,
        });

        return key === undefined
          ? { id: NO_GROUP_ID, key: null, label: NO_GROUP_LABEL }
          : { id: key.key, key: key.key, label: key.label ?? key.key };
      };
    };
    /** Opens a bucket for a group key. */
    const createBucket = (
      reference: CalendarGroupReference,
      key: CalendarEventGroupKey | undefined,
      ordering: ReadonlyMap<string, number> | undefined,
    ): CalendarGroupBucket => {
      return {
        events: [],
        order: getRootPlace(key, ordering),
        rank: key?.rank ?? key?.path ?? reference.label,
        ref: reference,
      };
    };
    /** Orders groups by their key positions. */
    const compareGroups = (
      left: CalendarGroupBucket,
      right: CalendarGroupBucket,
    ): number => {
      if (left.ref.key === null || right.ref.key === null) {
        return Number(left.ref.key === null) - Number(right.ref.key === null);
      }

      return left.order === right.order
        ? compareNatural(left.rank, right.rank)
        : left.order - right.order;
    };
    const collectBuckets = (
      events: readonly CalendarEventRecord[],
      options: Readonly<{
        grouping: EventGrouping;
        level: number;
        roots: ReadonlyMap<string, number> | undefined;
      }>,
    ): CalendarGroupBucket[] => {
      const { grouping, level, roots } = options;
      const isDefault = level === 0 && isDefaultGrouping(grouping);
      const groupOf = createGroupOf(grouping, roots, level);
      const ordering = isDefault ? roots : undefined;
      const buckets = new Map<string, CalendarGroupBucket>();

      for (const event of events) {
        const reference = groupOf(event);
        const key = getPrimaryKey(event, {
          isDefault,
          level,
          picksTags: !isDefault && grouping[level]?.tags !== undefined,
          roots,
        });
        const bucket =
          buckets.get(reference.id) ?? createBucket(reference, key, ordering);

        bucket.events.push(event);
        buckets.set(reference.id, bucket);
      }

      return [...buckets.values()].toSorted(compareGroups);
    };

    return { collectBuckets, createGroupOf };
  }, [getPrimaryKey, getRootPlace, compareNatural, isDefaultGrouping]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
