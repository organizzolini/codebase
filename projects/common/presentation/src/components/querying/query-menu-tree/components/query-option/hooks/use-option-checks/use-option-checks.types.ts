import type {
  QueryMenuNode,
  QueryMenuRow,
} from "../../../../query-menu-tree.types";

// 🏷️ Types

/** DOCT:use-option-checks */
export interface UseOptionChecksResult {
  toChecked: (
    row: QueryMenuRow,
    picked: readonly string[],
    counts: string | undefined,
  ) => "mixed" | boolean;
  toCounts: (
    node: QueryMenuNode,
    picked: readonly string[],
  ) => string | undefined;
}
