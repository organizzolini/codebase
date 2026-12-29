import type { QueryMenuLimit, QueryMenuRow } from "../../query-menu-tree.types";

// 🏷️ Types

/** How a menu is picked from. */
export interface UseQueryMenuPicksOptions {
  limit: QueryMenuLimit | undefined;
  multiple: boolean;
  onValueChange: (value: string[]) => void;
  value: readonly string[];
}

/** What a menu's picks and its cap decide. */
export interface UseQueryMenuPicksResult {
  /** Whether a row cannot be picked, disabled or past a cap. */
  isBlocked: (row: QueryMenuRow) => boolean;
  /** Whether a cap rules out a branch's box, its row still opening. */
  isCapped: (row: QueryMenuRow) => boolean;
  /** Picks a leaf, or what a branch's box stands for. */
  pick: (row: QueryMenuRow) => void;
  /** Why something cannot be picked, when something cannot. */
  reason: string | undefined;
}
