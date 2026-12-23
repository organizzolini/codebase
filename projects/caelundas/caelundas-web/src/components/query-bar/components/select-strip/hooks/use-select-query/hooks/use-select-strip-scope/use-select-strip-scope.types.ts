// 🏷️ Types
import type { SortLevelInput } from "../../../../../../../../graphql/generated/operations";
import type { EventGroupField } from "../../../../../group-strip/hooks/use-group-query/event-groups.types";

/**
 * How the selected columns scope the other strips.
 */
export interface UseSelectStripScopeResult {
  /**
   * The sorts left once columns are unselected.
   */
  dropHiddenSorts: (
    sorts: readonly SortLevelInput[] | undefined,
    selected: readonly string[],
    fields: readonly EventGroupField[],
  ) => readonly SortLevelInput[] | undefined;
  /**
   * The ids of the columns the table shows: the link's, else the defaults.
   */
  getSelectedColumnIds: (
    columns: readonly string[] | undefined,
  ) => readonly string[];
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
