import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";

// 🏷️ Types

/** One kind of thing to select, as the menu lists it. */
export interface SelectKind {
  /** The names of what is selected, by menu value. */
  chosen: ReadonlyMap<string, string>;
  key: "fields" | "metrics" | "tags";
  /** Starts the kind's menu values. */
  prefix: string;
}

/** The select strip's menu, and what is picked in it. */
export interface SelectMenu {
  items: QueryMenuNode[];
  kinds: SelectKind[];
  values: string[];
}
