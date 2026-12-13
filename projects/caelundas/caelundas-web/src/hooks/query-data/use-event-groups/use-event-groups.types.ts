import type { EventGroupNode } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CellGroupOrdering } from "../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type { UseBuildEventGroupsResult } from "./hooks/use-build-event-groups/use-build-event-groups.types";

// 🏷️ Types

/**
 * What names, orders and colors a cell's groups.
 */
export interface CalendarGroupOptions extends CellGroupOrdering {
  /**
   * Each tag's color by its key; a group without one takes its events'.
   */
  colors?: ReadonlyMap<string, string> | undefined;
}

/**
 * What the group tree gives beyond building it.
 */
export interface UseEventGroupsResult {
  /**
   * Builds a cell's group tree, in the API's order, and colored.
   */
  buildCalendarGroups: (
    events: readonly CalendarEventRecord[],
    grouping: readonly EventGroupLevelInput[],
    options: Readonly<CalendarGroupOptions>,
  ) => EventGroupNode[];
  /**
   * Groups events into a tree, a level each.
   */
  buildEventGroups: UseBuildEventGroupsResult["buildEventGroups"];
  /**
   * Orders each level of a group tree by the API's order.
   */
  orderEventGroups: (
    nodes: EventGroupNode[],
    order: null | readonly GroupOrder[] | undefined,
  ) => EventGroupNode[];
}
