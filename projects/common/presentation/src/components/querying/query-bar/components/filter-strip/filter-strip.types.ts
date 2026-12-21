import type { QueryMenuModel } from "../../../query-strip/query-strip.types";
import type { QueryCatalog, QueryFilterNode } from "../../query-bar.types";

// 🏷️ Types

/** What every node reads of the strip, so it can edit the tree. */
export interface FilterContext {
  catalog: QueryCatalog;
  edit: (
    path: readonly number[],
    replace: (found: QueryFilterNode) => QueryFilterNode | undefined,
  ) => void;
  /**
   * The add menu, which a group narrows to its own pick.
   */
  menu: QueryMenuModel;
}

/** Where a node sits: its context, whether a NOT holds it, and its path. */
export interface FilterSite {
  context: FilterContext;
  parentIsNot: boolean;
  path: readonly number[];
}
