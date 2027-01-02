import type {
  QueryMenuLimit,
  QueryMenuNode,
  QueryMenuRow,
} from "../../query-menu-tree.types";

// 🏷️ Types

/** A menu's values. */
export interface UseMenuValuesResult {
  canPick: (node: QueryMenuNode) => boolean;
  hasBox: (node: QueryMenuNode, multiple: boolean) => boolean;
  listLeaves: (node: QueryMenuNode, counted?: boolean) => QueryMenuNode[];
  listValues: (nodes: readonly QueryMenuNode[]) => string[];
  toChecked: (
    row: QueryMenuRow,
    picked: readonly string[],
    counts: string | undefined,
  ) => "mixed" | boolean;
  toCounts: (
    node: QueryMenuNode,
    picked: readonly string[],
  ) => string | undefined;
  toggleAll: (
    picked: readonly string[],
    values: readonly string[],
    limit?: QueryMenuLimit,
  ) => string[] | undefined;
  toggleValue: (values: readonly string[], value: string) => string[];
}
