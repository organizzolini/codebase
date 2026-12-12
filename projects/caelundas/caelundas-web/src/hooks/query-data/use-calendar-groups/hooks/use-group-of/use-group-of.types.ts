import type { CalendarGroupReference } from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";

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
}
