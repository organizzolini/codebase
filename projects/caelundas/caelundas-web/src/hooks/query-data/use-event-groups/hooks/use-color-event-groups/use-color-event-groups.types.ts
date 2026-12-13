import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * What coloring a group tree gives.
 */
export interface UseColorEventGroupsResult {
  /**
   * Colors each group of a tree, returning new nodes.
   */
  colorEventGroups: (
    nodes: readonly EventGroupNode[],
    colors: ReadonlyMap<string, string> | undefined,
  ) => EventGroupNode[];
}
