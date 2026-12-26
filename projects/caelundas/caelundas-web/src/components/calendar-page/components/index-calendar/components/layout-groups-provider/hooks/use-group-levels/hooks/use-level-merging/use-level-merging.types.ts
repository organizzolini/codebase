import type { GroupBatchRead } from "../../../../../../../../../calendar-frame/events-api.types";
import type { GroupLevelsStore } from "../use-group-level-store/calendar-group-tree.types";

// 🏷️ Types

/**
 * What levelMerging gives.
 */
export interface UseLevelMergingResult {
  /**
   * The store with the levels of every read since added.
   */
  mergeLevels: (
    store: GroupLevelsStore,
    reads: readonly Pick<GroupBatchRead, "levels">[],
  ) => GroupLevelsStore;
  /**
   * The open ids a complete level still holds.
   */
  pruneOpenIds: (
    open: ReadonlySet<string>,
    levels: GroupLevelsStore["levels"],
  ) => string[];
}
