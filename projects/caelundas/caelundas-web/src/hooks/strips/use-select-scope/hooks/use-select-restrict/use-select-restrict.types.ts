import type { EventGroupField } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Holds restrictSortKeys, restrictGroupFields, isTagSelected, isDerivedFieldSelected.
 */
export interface UseSelectRestrictResult {
  /**
   * Whether a derived filter field fits a selected column: Name for text, Start and End for duration.
   */
  isDerivedFieldSelected: (id: string, selected: readonly string[]) => boolean;
  /**
   * Whether a tag root or a tag of it is among the selected columns.
   */
  isTagSelected: (
    rootId: string,
    tagIds: readonly string[],
    selected: readonly string[],
  ) => boolean;
  /**
   * The tag roots a sort may rank by: those selected, or only their selected tags.
   */
  restrictGroupFields: (
    fields: readonly EventGroupField[],
    selected: readonly string[],
  ) => EventGroupField[];
  /**
   * The sort keys for the selected columns: Tags and Event count, then each of Name, Start, End and Duration with its column.
   */
  restrictSortKeys: (selected: readonly string[]) => readonly string[];
  // TODO: Declare what the hook returns.
}
