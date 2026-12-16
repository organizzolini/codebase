import type { GroupPageRead } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";

// 🏷️ Types

/**
 * What drops the open ids a loaded level no longer holds.
 */
export interface UsePruneOpenGroupsResult {
  /** Hands `onOpenChange` the open ids without those a loaded level lacks. */
  pruneOpenGroups: (pages: readonly GroupPageRead[]) => void;
}
