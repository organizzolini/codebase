// 🏷️ Types

/**
 * The link's open groups and their handler.
 */
export interface UseOpenQueryResult {
  /** Writes the open groups to the link in place, keeping only those whose parent is open too. */
  onChange: (open: readonly string[]) => void;
  /** The ids of the groups the link holds open. */
  value: readonly string[];
}
