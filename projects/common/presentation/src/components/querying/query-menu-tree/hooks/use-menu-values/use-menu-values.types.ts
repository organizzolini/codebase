import type {
  QueryMenuLimit,
  QueryMenuNode,
} from "../../query-menu-tree.types";

// 🏷️ Types

/** DOCT:use-menu-values */
export interface UseMenuValuesResult {
  hasBox: (node: QueryMenuNode, multiple: boolean) => boolean;
  isUnloaded: (options: QueryMenuNode) => boolean;
  listLeaves: (node: QueryMenuNode, counted?: boolean) => QueryMenuNode[];
  listRelations: (
    node: QueryMenuNode,
  ) => Record<"children" | "descendants" | "leaves", string[]>;
  listValues: (nodes: readonly QueryMenuNode[]) => string[];
  toggleAll: (
    picked: readonly string[],
    values: readonly string[],
    limit?: QueryMenuLimit,
  ) => string[] | undefined;
  toggleValue: (values: readonly string[], value: string) => string[];
  toPickState: (
    values: readonly string[],
    picked: readonly string[],
  ) => "mixed" | boolean;
}
