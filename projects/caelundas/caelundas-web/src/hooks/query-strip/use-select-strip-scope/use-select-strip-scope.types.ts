// 🏷️ Types
import type { EventGroupField } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  EventSortLevelInput,
  SortKey,
} from "../../../graphql/generated/operations";

/**
 * How the selected columns scope the other strips.
 */
export interface UseSelectStripScopeResult {
  /**
   * The sorts left once columns are unselected.
   */
  dropHiddenSorts: (
    sorts: readonly EventSortLevelInput[] | undefined,
    selected: readonly string[],
    fields: readonly EventGroupField[],
  ) => readonly EventSortLevelInput[] | undefined;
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
  restrictSortKeys: (selected: readonly string[]) => readonly SortKey[];
}
