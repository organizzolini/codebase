import type { EventFilterField } from "../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { EventGroupField } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";

// 🏷️ Types

/**
 * Restricts the filter, group and sort to the selected columns.
 */
export interface UseSelectScopeResult {
  /**
   * The sorts left once columns are unselected: Tags, Event count.
   */
  dropHiddenSorts: (
    sorts: readonly GroupSort[] | undefined,
    selected: readonly string[],
    fields: readonly EventGroupField[],
  ) => readonly GroupSort[] | undefined;
  /**
   * The ids of the columns the table shows: the link's.
   */
  getSelectedColumnIds: (
    columns: readonly string[] | undefined,
  ) => readonly string[];
  /**
   * Whether a tag root or a tag of it is among the.
   */
  isTagSelected: (
    rootId: string,
    tagIds: readonly string[],
    selected: readonly string[],
  ) => boolean;
  /**
   * The filter fields that fit a selected column: tag roots.
   */
  restrictFilterFields: (
    fields: readonly EventFilterField[],
    selected: readonly string[],
  ) => EventFilterField[];
  /**
   * The tag roots a sort may rank by: those selected.
   */
  restrictGroupFields: (
    fields: readonly EventGroupField[],
    selected: readonly string[],
  ) => EventGroupField[];
  /**
   * The sort keys for the selected columns: Tags and Event count.
   */
  restrictSortKeys: (selected: readonly string[]) => readonly string[];
  // TODO: Declare what the hook returns.
}
