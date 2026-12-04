import type { EventGroupLevel } from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Joins and trims the runs spliced into a grouping.
 */
export interface UseRunSpliceResult {
  /**
   * The replacement joined with tags other levels hold.
   */
  withJoined: (
    replacement: EventGroupLevel,
    grouping: readonly EventGroupLevel[],
    levels: readonly number[],
  ) => EventGroupLevel;
  /**
   * The level once no replacement holds its tag root's tags.
   */
  withoutAllMoved: (
    level: EventGroupLevel,
    moved: readonly EventGroupLevel[],
  ) => EventGroupLevel | undefined;
  // TODO: Declare what the hook returns.
}
