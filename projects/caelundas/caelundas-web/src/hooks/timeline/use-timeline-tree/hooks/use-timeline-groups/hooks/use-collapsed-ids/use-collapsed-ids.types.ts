import type { TimelineRows } from "../../../../../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type { TimelineGroupList } from "../../use-timeline-groups.types";

// 🏷️ Types

/**
 * Lists the collapsed and toggled group ids.
 */
export interface UseCollapsedIdsResult {
  /**
   * The first group at each level, as a list that changes only when the path does.
   */
  firstPath: string[];
  /**
   * The group rows that are closed: every one not open.
   */
  getCollapsedIds: (
    groupIds: readonly string[],
    expanded: ReadonlySet<string>,
  ) => string[];
  /**
   * The ids in one list and not the other.
   */
  getToggledIds: (
    before: readonly string[],
    after: readonly string[],
  ) => string[];
  /**
   * Every group's id, as a list that changes only when the ids do.
   */
  groupIds: string[];
  /**
   * Every group's level, as a list that changes only when they do.
   */
  groupLevels: number[];
  /**
   * The group rows of a timeline, their levels.
   */
  listTimelineGroups: (rows: TimelineRows) => TimelineGroupList;
  // TODO: Declare what the hook returns.
}
