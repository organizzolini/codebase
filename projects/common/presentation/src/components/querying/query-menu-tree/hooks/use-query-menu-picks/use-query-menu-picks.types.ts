import type {
  QueryMenuEllipsis,
  QueryMenuLimit,
  QueryMenuRow,
} from "../../query-menu-tree.types";

// 🏷️ Types

/** How a menu is picked from. */
export interface UseQueryMenuPicksOptions {
  limit: QueryMenuLimit | undefined;
  multiple: boolean;
  onValueChange: (value: string[]) => void;
  /** The picks ellipsis menus read and edit, when not the tree's own. */
  relations:
    | undefined
    | {
        onValueChange: (value: string[]) => void;
        value: readonly string[];
      };
  value: readonly string[];
  verb: string | undefined;
}

/** What a menu's picks and its cap decide. */
export interface UseQueryMenuPicksResult {
  /** What ellipsis menus share, when branches have them. */
  ellipsis: QueryMenuEllipsis | undefined;
  /** Whether a row cannot be picked, disabled or past a cap. */
  isBlocked: (row: QueryMenuRow) => boolean;
  /** Whether a cap rules out a branch's box, its row still opening. */
  isCapped: (row: QueryMenuRow) => boolean;
  /** Picks a leaf, or what a branch's box stands for. */
  pick: (row: QueryMenuRow) => void;
  /** Why something cannot be picked, when something cannot. */
  reason: string | undefined;
}
