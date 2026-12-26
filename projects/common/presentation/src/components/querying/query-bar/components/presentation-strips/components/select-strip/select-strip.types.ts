import type {
  QueryMenuLimit,
  QueryMenuNode,
} from "../../../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryAttributeRow,
  QueryPickLook,
} from "../../../../query-bar.types";

// 🏷️ Types

/** What a catalog of either shape offers to select. */
export interface SelectChoices {
  /** Whether the catalog is of the shared shape. */
  isShared: boolean;
  /** What names a pick without being offered. */
  named: readonly QueryAttributeRow[];
  offered: readonly QueryAttributeRow[];
  /** The menu's rows, each under its heading. */
  tree: readonly QueryAttributeRow[];
}

/** The shared shape's rows as they are listed. */
export interface SelectLists {
  offered: QueryAttributeRow[];
  tree: QueryAttributeRow[];
}

/** The select strip's menu, and what is picked in it. */
export interface SelectMenu {
  /** What is selected, by menu value, a heading at a time. */
  chosen: ReadonlyMap<string, QueryPickLook>[];
  items: QueryMenuNode[];
  /** What a cap on attributes blocks, when there is one. */
  limit: QueryMenuLimit | undefined;
  /** Writes what the menu's picks select. */
  onValueChange: (next: readonly string[]) => void;
  values: string[];
}
