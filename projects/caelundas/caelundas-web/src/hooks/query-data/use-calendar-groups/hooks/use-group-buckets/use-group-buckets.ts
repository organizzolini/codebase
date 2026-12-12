import { useCallback } from "react";

import type {
  CalendarGroupBucket,
  CalendarGroupReference,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventGroupKeyFieldsFragment } from "../../../../../graphql/generated/operations";
import type {
  UseGroupBucketsProperties,
  UseGroupBucketsResult,
} from "./use-group-buckets.types";

// 🧩 Hook

/**
 * Gives group buckets functions.
 */
export function useGroupBuckets(
  properties: Readonly<UseGroupBucketsProperties>,
): UseGroupBucketsResult {
  const { compareNatural } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Orders groups by tag order, the keyless group last.
   */
  const compareGroups = useCallback(
    (left: CalendarGroupBucket, right: CalendarGroupBucket): number => {
      if (left.ref.key === null || right.ref.key === null) {
        return Number(left.ref.key === null) - Number(right.ref.key === null);
      }

      return left.order === right.order
        ? compareNatural(left.rank, right.rank)
        : left.order - right.order;
    },
    [compareNatural],
  );

  /**
   * Keeps groups' order, the keyless group last.
   */
  const compareKeyedFirst = useCallback(
    (left: CalendarGroupBucket, right: CalendarGroupBucket): number => {
      return Number(left.ref.key === null) - Number(right.ref.key === null);
    },
    [],
  );

  /**
   * An empty group bucket, ranked by its key's tag and root place.
   */
  const createBucket = useCallback(
    (
      reference: CalendarGroupReference,
      key: EventGroupKeyFieldsFragment | undefined,
      order: number,
    ): CalendarGroupBucket => {
      return {
        events: [],
        order,
        rank: key?.rank ?? key?.path ?? key?.key ?? reference.label,
        ref: reference,
      };
    },
    [],
  );

  /**
   * The events' most common color, first met on ties; none if uncolored.
   */
  const getDominantColor = useCallback(
    (events: readonly CalendarEventRecord[]): string | undefined => {
      const counts = new Map<string, number>();
      let best: string | undefined;
      let bestCount = 0;

      for (const event of events) {
        if (event.color !== null) {
          const count = (counts.get(event.color) ?? 0) + 1;

          counts.set(event.color, count);

          if (count > bestCount) {
            best = event.color;
            bestCount = count;
          }
        }
      }

      return best;
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { compareGroups, compareKeyedFirst, createBucket, getDominantColor };
}
