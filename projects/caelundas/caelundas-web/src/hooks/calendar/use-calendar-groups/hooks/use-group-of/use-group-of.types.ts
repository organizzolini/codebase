import type { CalendarGroupReference } from "../../../../../components/calendar/events-calendar/components/calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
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
