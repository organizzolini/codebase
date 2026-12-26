import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { AttributeIndex } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";

// 🏷️ Types

/**
 * What eventGroupKeys gives.
 */
export interface UseEventGroupKeysResult {
  /**
   * The date group that owns a time key, or undefined.
   */
  ownerOfTimeKey: (key: string) => string | undefined;
  /**
   * An event's group keys at one grouping level.
   */
  readGroupKeys: (
    event: CalendarEventRecord,
    level: readonly string[],
    attributes: AttributeIndex,
  ) => string[];
}
