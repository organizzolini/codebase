// 🏷️ Types

import type { EventFilterField } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGroupField } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";

/**
 * How the selected columns scope the other strips.
 */
export interface UseSelectStripScopeResult {
  /**
   * The sorts left once columns are unselected.
   */
  dropHiddenSorts: (
    sorts: readonly GroupSort[] | undefined,
    selected: readonly string[],
    fields: readonly EventGroupField[],
  ) => readonly GroupSort[] | undefined;
  /**
   * The ids of the columns the table shows: the link's, else the defaults.
   */
  getSelectedColumnIds: (
    columns: readonly string[] | undefined,
  ) => readonly string[];
  /**
   * Whether a tag root or a tag of it is among the selected columns.
   */
  isTagSelected: (
    rootId: string,
    tagIds: readonly string[],
    selected: readonly string[],
  ) => boolean;
  /**
   * The filter fields that fit a selected column.
   */
  restrictFilterFields: (
    fields: readonly EventFilterField[],
    selected: readonly string[],
  ) => EventFilterField[];
  /**
   * The tag roots a sort may rank by.
   */
  restrictGroupFields: (
    fields: readonly EventGroupField[],
    selected: readonly string[],
  ) => EventGroupField[];
  /**
   * The sort keys for the selected columns.
   */
  restrictSortKeys: (selected: readonly string[]) => readonly string[];
}
