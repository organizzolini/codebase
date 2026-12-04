import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupNode } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * The groups of the table's events, and the ids that name them.
 */
export interface UseTableGroupDataResult {
  /**
   * The ids of the first path down the groups, the one that starts open.
   */
  firstPath: string[];
  /**
   * Every group's id.
   */
  groupIds: string[];
  /**
   * Every group's level.
   */
  groupLevels: number[];
  /**
   * The events in range, grouped and sorted.
   */
  groups: EventGroupNode[];
  /**
   * The icon of each grouping level, where it has one.
   */
  levelIcons: (string | undefined)[];
  /**
   * The events in range, sorted, as a flat list.
   */
  listed: CalendarEventRecord[];
  /**
   * The data by value: a change in it resets which groups are open.
   */
  resetKey: string;
  // TODO: Declare what the hook returns.
}
