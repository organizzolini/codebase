import type { CalendarEventGroupKey } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  GroupBucket,
  GroupDescription,
  GroupParent,
  LevelContext,
  RankedGroupNode,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";

// 🏷️ Types

/**
 * Describes a group and builds its child nodes.
 */
export interface UseGroupDescribeResult {
  /**
   * Describes a group for one key: a tag's name and path.
   */
  describeGroup: (
    groupKey: CalendarEventGroupKey | null,
    context: LevelContext,
    heading: string,
  ) => GroupDescription;
  /**
   * The groups one parent's events fall into at a level.
   */
  toGroupNodes: (
    parent: GroupParent,
    groups: Readonly<{
      buckets: readonly GroupBucket[];
      descriptions: readonly GroupDescription[];
    }>,
    level: number,
  ) => RankedGroupNode[];
  // TODO: Declare what the hook returns.
}
