import type { EventGroupNode } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  GroupSort,
  TagRanks,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseGroupNamesResult } from "../use-group-names/use-group-names.types";
import type { UseGroupSortingResult } from "../use-group-sorting/use-group-sorting.types";

// 🏷️ Types

/**
 * What useGroupRanking needs from the hooks beside it.
 */
export interface UseGroupRankingProperties {
  compareNatural: UseGroupNamesResult["compareNatural"];
  measureGroup: UseGroupSortingResult["measureGroup"];
  sortGroupEvents: UseGroupSortingResult["sortGroupEvents"];
}

/**
 * Orders sibling groups by their name, span or size.
 */
export interface UseGroupRankingResult {
  /**
   * Orders every level of a group tree by sorts, the first first.
   */
  sortEventGroups: (
    nodes: EventGroupNode[],
    sorts: readonly GroupSort[] | undefined,
    ranks?: TagRanks,
  ) => EventGroupNode[];
  // TODO: Declare what the hook returns.
}
