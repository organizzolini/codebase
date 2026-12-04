import type {
  EventFacetValue,
  OfferedValue,
  TagMenuFlag,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { TagItemRow } from "../../../../../components/calendar-query/calendar-group-strip/calendar-group-strip.types";
import type { EventGroupField } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * Holds toTagItemRows, toFieldItem, pickCandidates.
 */
export interface UseGroupCandidatesResult {
  /**
   * The tags a menu may list: every one, or only those with tags beneath them.
   */
  pickCandidates: (
    values: readonly EventFacetValue[],
    leaves: boolean,
  ) => EventFacetValue[];
  /**
   * One tag root's row: its tags beneath it, left out when the menu offers neither it nor a tag in it.
   */
  toFieldItem: (
    field: EventGroupField,
    children: readonly CascaderNode[],
    flag: TagMenuFlag,
  ) => CascaderNode | undefined;
  /**
   * Each offered tag as a row at its depth, a shared tag's value holding its path.
   */
  toTagItemRows: (
    offered: readonly OfferedValue[],
    descriptions: readonly string[],
    shared: boolean,
  ) => TagItemRow[];
  // TODO: Declare what the hook returns.
}
