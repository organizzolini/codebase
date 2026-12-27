import type { QueryMenuRow } from "../../query-menu-tree.types";

// 🏷️ Types

/** Which branches are open, and how a press changes that. */
export interface UseQueryMenuOpenResult {
  /**
   * The keys of the open branches.
   */
  open: readonly string[];
  /**
   * Opens or closes a branch.
   */
  toggle: (row: QueryMenuRow) => void;
}
