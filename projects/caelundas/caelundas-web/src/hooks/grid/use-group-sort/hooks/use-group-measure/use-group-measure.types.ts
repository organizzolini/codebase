import type {
  CalendarEventGroup,
  MeasuredGroup,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type {
  GroupSort,
  TagRanks,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";

// 🏷️ Types

/**
 * Measures groups under the sorts that apply.
 */
export interface UseGroupMeasureResult {
  /**
   * The sorts that measure groups here: every one but a metric, which has nothing to measure.
   */
  listApplicableSorts: (sorts: readonly GroupSort[] | undefined) => GroupSort[];
  /**
   * A group's number or text under one sort: its tag path, name, count, first start, first end, total duration, or lowest tag place.
   */
  measureGroup: (
    group: CalendarEventGroup,
    sort: GroupSort,
    ranks: TagRanks | undefined,
  ) => number | string;
  /**
   * Turns each text measure into its place among the texts, ordered naturally, so comparing two groups is a difference.
   */
  numberTexts: (rows: readonly MeasuredGroup[], width: number) => void;
  // TODO: Declare what the hook returns.
}
