import type { GroupTree } from "../use-group-level-store/calendar-group-tree.types";
import type { UseGroupPageOptionsResult } from "../use-group-page-options/use-group-page-options.types";
import type { AskedParent } from "../use-open-group-reads/use-open-group-reads.types";
import type { QueryClient } from "@tanstack/react-query";

// 🏷️ Types

/**
 * Turns the pages asked for into queries.
 */
export interface UsePageQueriesResult {
  /**
   * How one page of groups is read.
   */
  groupPageOptions: UseGroupPageOptionsResult["groupPageOptions"];
  /**
   * The queries of the asked pages, and the parent of each.
   */
  listPageQueries: (
    client: QueryClient,
    tree: GroupTree | null,
    wanted: Readonly<{
      asked: ReadonlyMap<string, AskedParent>;
      open: ReadonlySet<string>;
    }>,
  ) => {
    parents: string[];
    queries: (ReturnType<UseGroupPageOptionsResult["groupPageOptions"]> & {
      enabled: boolean;
    })[];
  };
}
