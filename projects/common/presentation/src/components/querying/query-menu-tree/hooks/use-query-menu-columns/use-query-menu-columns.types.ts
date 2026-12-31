import type { QueryMenuRow } from "../../query-menu-tree.types";

// 🏷️ Types

/** Which branch each column shows, and how a press changes that. */
export interface UseQueryMenuColumnsResult {
  /** The keys of the open branches, one in each column but the last. */
  open: readonly string[];
  /** Shows a branch's rows in the next column. */
  toggle: (row: QueryMenuRow) => void;
}
