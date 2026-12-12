import type {
  CalendarGroupBucket,
  CalendarGroupReference,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventGroupKeyFieldsFragment } from "../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What group buckets needs.
 */
export interface UseGroupBucketsProperties {
  /**
   * Compares two ranks in natural order.
   */
  compareNatural: (left: string, right: string) => number;
}

/**
 * What group buckets gives.
 */
export interface UseGroupBucketsResult {
  /**
   * Orders groups by their tags' order, the group of events with no key last.
   */
  compareGroups: (
    left: CalendarGroupBucket,
    right: CalendarGroupBucket,
  ) => number;
  /**
   * Keeps groups as they came, the group of events with no key.
   */
  compareKeyedFirst: (
    left: CalendarGroupBucket,
    right: CalendarGroupBucket,
  ) => number;
  /**
   * An empty bucket for a group, ranked by its key's tag and.
   */
  createBucket: (
    reference: CalendarGroupReference,
    key: EventGroupKeyFieldsFragment | undefined,
    order: number,
  ) => CalendarGroupBucket;
  /**
   * The color most of the events share, the first met winning a.
   */
  getDominantColor: (
    events: readonly CalendarEventRecord[],
  ) => string | undefined;
}
