import type { GroupPageRead } from "../../../../../../hooks/use-event-pages/hooks/use-page-readers/events-api.types";

// 🏷️ Types

/**
 * What drops the open ids a loaded level no longer holds.
 */
export interface UsePruneOpenGroupsResult {
  /** Hands `onOpenChange` the open ids without those a loaded level lacks. */
  pruneOpenGroups: (pages: readonly GroupPageRead[]) => void;
}
