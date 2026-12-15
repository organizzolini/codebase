import type { EventGroupLevelInput } from "../../../../../../graphql/generated/operations";
import type {
  EventGroupField,
  EventGroupNode,
} from "../../../../../query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../../../query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * The function that builds the group tree.
 */
export interface UseBuildEventGroupsResult {
  /**
   * Groups events into a tree, a level each.
   */
  buildEventGroups: (
    events: readonly CalendarEventRecord[],
    grouping: readonly EventGroupLevelInput[],
    fields: readonly EventGroupField[],
  ) => EventGroupNode[];
}
