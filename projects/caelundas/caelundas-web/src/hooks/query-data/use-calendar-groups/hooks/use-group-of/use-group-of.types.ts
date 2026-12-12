import type { CalendarGroupReference } from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  EventGroupKeyFieldsFragment,
  EventGroupLevelInput,
} from "../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What group of gives.
 */
export interface UseGroupOfResult {
  /**
   * Names the group an event falls under; each falls under.
   */
  createGroupOf: (
    grouping: readonly EventGroupLevelInput[],
    roots?: ReadonlyMap<string, number>,
    level?: number,
  ) => (event: CalendarEventRecord) => CalendarGroupReference;
  /**
   * The key of the deepest picked tag, first by path.
   */
  findDeepestKey: (
    keys: readonly EventGroupKeyFieldsFragment[] | undefined,
  ) => EventGroupKeyFieldsFragment | undefined;
  /**
   * The key an event is grouped under: that of its first root in order.
   */
  getPrimaryKey: (
    event: CalendarEventRecord,
    options: Readonly<{
      level: number;
      roots: ReadonlyMap<string, number> | undefined;
    }>,
  ) => EventGroupKeyFieldsFragment | undefined;
  /**
   * A key's root's place in the order of roots, past every root.
   */
  getRootPlace: (
    key: EventGroupKeyFieldsFragment | undefined,
    roots: ReadonlyMap<string, number> | undefined,
  ) => number;
}
