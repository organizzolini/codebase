import type { UseGroupPageOptionsResult } from "../use-group-page-options/use-group-page-options.types";
import type { AskedParent } from "../use-open-group-reads/use-open-group-reads.types";

// 🏷️ Types

/**
 * The queries of the asked pages, and the parent of each.
 */
export interface PageQueries {
  parents: string[];
  queries: (ReturnType<UseGroupPageOptionsResult["groupPageOptions"]> & {
    enabled: boolean;
  })[];
}

/**
 * The asked pages as queries, the same until what is asked changes.
 */
export interface UsePageQueriesResult extends PageQueries {
  /**
   * How one page of groups is read.
   */
  groupPageOptions: UseGroupPageOptionsResult["groupPageOptions"];
}

/**
 * The pages asked for, by parent, and the groups open.
 */
export interface WantedPages {
  asked: ReadonlyMap<string, AskedParent>;
  open: ReadonlySet<string>;
}
