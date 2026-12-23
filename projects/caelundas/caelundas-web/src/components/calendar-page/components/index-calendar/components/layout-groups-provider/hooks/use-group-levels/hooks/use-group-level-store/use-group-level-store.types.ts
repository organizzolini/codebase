import type { GroupLevelsStore } from "./calendar-group-tree.types";

// 🏷️ Types

/**
 * The open ids, and where those still held go.
 */
export interface GroupLevelPruning {
  onOpenChange: ((open: string[]) => void) | undefined;
  open: ReadonlySet<string>;
}

/**
 * What the group levels hold.
 */
export interface UseGroupLevelStoreResult {
  /** The load's tree with the pages read since. */
  store: GroupLevelsStore;
}
