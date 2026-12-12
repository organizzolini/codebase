import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/** One drawn row of a tree: its item and where it sits. */
export interface QueryMenuRow {
  depth: number;
  /**
   * Whether items lie beneath it.
   */
  isBranch: boolean;
  /**
   * Whether the items beneath it are drawn.
   */
  isExpanded: boolean;
  node: CascaderNode;
  /**
   * The value of the branch above it, none at the top.
   */
  parent: string | undefined;
}

/**
 * What a tree reads to draw its rows and move among them.
 */
export interface UseQueryMenuRowsResult {
  /**
   * The value of the row a step from the highlighted one, skipping disabled rows.
   */
  findNextRow: (
    rows: readonly QueryMenuRow[],
    highlighted: string | undefined,
    step: -1 | 1,
  ) => string | undefined;
  /**
   * The rows to draw: open branches' rows as a tree, or every kept match flat while searching.
   */
  listRows: (
    items: readonly CascaderNode[],
    context: Readonly<{
      keep: (node: CascaderNode) => boolean;
      open: readonly string[];
      query: string;
    }>,
  ) => QueryMenuRow[];
  /**
   * The open branches after one opens or closes.
   */
  toggleOpen: (open: readonly string[], value: string) => string[];
}
