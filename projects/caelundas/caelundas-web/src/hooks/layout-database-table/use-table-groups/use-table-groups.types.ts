import type { EventGroupNode } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupOrder } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * What table groups gives.
 */
export interface UseTableGroupsResult {
  /**
   * The icon of each grouping level's field, for a derived field.
   */
  getLevelIcons: (levelsKey: string) => (string | undefined)[];
  /**
   * The groups the API listed on the page.
   */
  keepListedGroups: (
    groups: readonly EventGroupNode[],
    listed: null | readonly GroupOrder[] | undefined,
  ) => EventGroupNode[];
}
