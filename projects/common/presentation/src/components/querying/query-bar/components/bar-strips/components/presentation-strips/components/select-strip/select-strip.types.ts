import type {
  QueryMenuLimit,
  QueryMenuNode,
} from "../../../../../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryCatalogNodeOption,
  QueryCatalogOption,
} from "../../../../../../query-bar.types";

// 🏷️ Types

/** How a pick's facet is drawn. */
export type PickLook = Pick<QueryCatalogOption, "icon" | "name" | "title">;

/** What a catalog offers to select. */
export interface SelectChoices {
  offered: SelectRow[];
  /** The menu's rows, each under its heading. */
  tree: SelectRow[];
}

/** The select strip's menu, and what is picked in it. */
export interface SelectMenu {
  /** What is selected, by menu value, a heading at a time. */
  chosen: ReadonlyMap<string, PickLook>[];
  items: QueryMenuNode[];
  /** What a cap on attributes blocks, when there is one. */
  limit: QueryMenuLimit | undefined;
  /** Writes what the menu's picks select. */
  onValueChange: (next: readonly string[]) => void;
  values: string[];
}

/** An option, and the heading it is listed under. */
export interface SelectRow extends QueryCatalogNodeOption {
  heading?: string | undefined;
}
