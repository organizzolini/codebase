import type {
  QueryMenuColumn,
  QueryMenuDrawn,
  QueryMenuNestedRow,
  QueryMenuNode,
  QueryMenuRow,
} from "../../query-menu-tree.types";

// 🏷️ Types

/** A menu tree's rows. */
export interface UseMenuRowsResult {
  listColumns: (rows: readonly QueryMenuRow[]) => QueryMenuColumn[];
  listDefaultOpen: (
    items: readonly QueryMenuNode[],
  ) => { key: string; node: QueryMenuNode }[];
  listPickedBranches: (
    items: readonly QueryMenuNode[],
    picked: readonly string[],
  ) => string[];
  listRows: (
    items: readonly QueryMenuNode[],
    state: Readonly<{
      noteBranches?: boolean | undefined;
      open: readonly string[];
      query: string;
    }>,
  ) => QueryMenuDrawn;
  nestRows: (rows: readonly QueryMenuRow[]) => QueryMenuNestedRow[];
  toRowId: (prefix: string, key: string) => string;
}
