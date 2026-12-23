import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type { QueryCatalogOption } from "../../query-bar.types";

// 🏷️ Types

/** One kind of thing to select, as the menu lists it. */
export interface SelectKind {
  /** What is selected, by menu value. */
  chosen: ReadonlyMap<
    string,
    Pick<QueryCatalogOption, "icon" | "name" | "title">
  >;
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
