import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CellGroupOrdering } from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * What orders and colors a tree: sorts, roots, event order.
 */
export interface ArrangeContext extends Pick<
  CellGroupOrdering,
  "aggregates" | "isSorted" | "roots"
> {
  colors: ReadonlyMap<string, string> | undefined;
  /**
   * Whether the grouping is the default, whose first level the roots order.
   */
  isDefault: boolean;
  /**
   * Each event's place in the order it was listed, for a sort by events.
   */
  places: ReadonlyMap<CalendarEventRecord, number>;
}

/**
 * What arranging a group tree gives.
 */
export interface UseArrangeEventGroupsResult {
  /**
   * Orders every level of a tree and colors each group.
   */
  arrangeEventGroups: (
    nodes: EventGroupNode[],
    context: Readonly<ArrangeContext>,
  ) => EventGroupNode[];
}
