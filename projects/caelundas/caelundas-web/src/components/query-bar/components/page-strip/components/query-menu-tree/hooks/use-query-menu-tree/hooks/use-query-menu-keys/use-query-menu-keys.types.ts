import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * What the Left key does in the tree.
 */
export interface UseQueryMenuKeysResult {
  /**
   * What Left does on a row: close it, else its parent and the rows up.
   */
  findLeftTarget: (
    items: readonly CascaderNode[],
    expanded: readonly string[],
    position: number,
  ) => undefined | { parent: string; steps: number };
}
