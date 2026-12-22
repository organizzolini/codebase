import type { QueryMenuModel } from "../../../query-strip/query-strip.types";
import type { QueryCatalog, QueryFilterNode } from "../../query-bar.types";

// 🏷️ Types

/** What every node reads of the strip to edit the tree. */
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

/** A node's context, path and whether a NOT holds it. */
export interface FilterSite {
  context: FilterContext;
  parentIsNot: boolean;
  path: readonly number[];
}
