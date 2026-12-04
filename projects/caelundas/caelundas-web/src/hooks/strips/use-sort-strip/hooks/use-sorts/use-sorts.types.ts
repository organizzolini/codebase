import type { GroupSort } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";

// 🏷️ Types

/**
 * Holds toSortToken, toSortValue, parseSortToken, toSorts.
 */
export interface UseSortsResult {
  /**
   * The sort a ticked value names, ascending, or nothing for a stale value.
   */
  parseSortToken: (token: string) => GroupSort | undefined;
  /**
   * The sorts after a list click: sorts still ticked keep their place and direction, newly ticked ones follow, ascending; none means the default.
   */
  toSorts: (
    next: readonly string[],
    previous: readonly GroupSort[],
  ) => GroupSort[] | undefined;
  /**
   * A sort's token in the list: its key, or the tag a tag sort ranks by after a prefix.
   */
  toSortToken: (sort: GroupSort) => string;
  /**
   * The values ticked for sorts: one for each.
   */
  toSortValue: (sorts: readonly GroupSort[]) => string[];
  // TODO: Declare what the hook returns.
}
