import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";

// 🏷️ Types

/** The select strip's menu, and what is picked in it. */
export interface SelectMenu {
  /** The names of what is selected, by menu value, a heading at a time. */
  chosen: ReadonlyMap<string, string>[];
  items: QueryMenuNode[];
  /** Where each attribute's heading comes, by slug. */
  ranks: ReadonlyMap<string, number>;
  values: string[];
}
