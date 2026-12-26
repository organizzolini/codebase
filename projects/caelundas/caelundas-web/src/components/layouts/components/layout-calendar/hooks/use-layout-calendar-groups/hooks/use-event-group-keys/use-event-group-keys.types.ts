import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { AttributeIndex } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";

// 🏷️ Types

/**
 * What eventGroupKeys gives.
 */
export interface UseEventGroupKeysResult {
  /**
   * The keys of a time period, or specific key, one event is in.
   */
  matchTimeEntry: (
    event: CalendarEventRecord,
    owner: string,
    normalized: string,
  ) => string[];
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
