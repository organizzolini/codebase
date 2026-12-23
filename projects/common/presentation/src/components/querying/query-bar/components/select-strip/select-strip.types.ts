import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryCatalogNodeOption,
  QueryCatalogOption,
} from "../../query-bar.types";

// 🏷️ Types

/** A heading's row, and the attributes listed beneath it. */
export interface Heading {
  options: QueryCatalogNodeOption[];
  row: QueryCatalogNodeOption;
}

/** What a selected facet draws. */
export type SelectChoice = Pick<QueryCatalogOption, "icon" | "name">;

/** The select strip's menu, and what is picked in it. */
export interface SelectMenu {
  /** What is selected, by menu value, a heading at a time. */
  chosen: ReadonlyMap<string, SelectChoice>[];
  items: QueryMenuNode[];
  /** Where each attribute's heading comes, by slug. */
  ranks: ReadonlyMap<string, number>;
  values: string[];
}
