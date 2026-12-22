import type { EventGroupNode } from "../../../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";

// 🏷️ Types

/**
 * What all day groups gives.
 */
export interface UseAllDayGroupsResult {
  /**
   * A day's groups as pills in the slim row, and as cards.
   */
  partitionGroups: (
    groups: readonly EventGroupNode[],
    open: ReadonlySet<string>,
    place: string,
  ) => {
    closed: EventGroupNode[];
    opened: EventGroupNode[];
  };
}
