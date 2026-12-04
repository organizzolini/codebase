import type {
  CalendarEventGroupKey,
  CalendarEventRecord,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  GroupBucket,
  GroupParent,
  RankedGroupNode,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";

// 🏷️ Types

/**
 * Collects the groups of a level and promotes lone children.
 */
export interface UseGroupCollectResult {
  /**
   * Gathers the events of one level into a bucket per key.
   */
  collectGroups: (
    events: readonly CalendarEventRecord[],
    keyLists: readonly (readonly CalendarEventGroupKey[])[],
  ) => GroupBucket[];
  /**
   * The keys each event has at a level.
   */
  listLevelKeys: (
    events: readonly CalendarEventRecord[],
    level: number,
    within: string | undefined,
  ) => (readonly CalendarEventGroupKey[])[];
  /**
   * Adds the groups of a split to their parent.
   */
  promoteGroups: (
    split: readonly RankedGroupNode[],
    parent: GroupParent,
    next: GroupParent[],
  ) => void;
  // TODO: Declare what the hook returns.
}
