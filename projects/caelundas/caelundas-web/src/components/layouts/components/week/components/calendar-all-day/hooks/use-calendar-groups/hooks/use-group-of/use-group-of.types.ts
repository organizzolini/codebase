import type { EventGroupLevelInput } from "../../../../../../../../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../../../../../../../calendar-loader/calendar-records.types";
import type { CalendarGroupReference } from "../../calendar-groups.types";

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
