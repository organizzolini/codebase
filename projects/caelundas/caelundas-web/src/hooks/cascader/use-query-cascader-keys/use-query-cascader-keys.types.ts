import type { CascaderNode } from "@codebase/presentation";
import type { KeyboardEvent } from "react";

// 🏷️ Types

/**
 * What the cascader does on the Left key.
 */
export interface UseQueryCascaderKeysResult {
  /**
   * Left closes an open row, else moves to and closes its parent.
   */
  closeParentOnLeft: (
    event: KeyboardEvent<HTMLDivElement>,
    context: Readonly<{
      current: readonly string[];
      items: readonly CascaderNode[];
      update: (expanded: string[]) => void;
    }>,
  ) => void;
  /**
   * What Left does on a row: close it, else its parent and the rows up.
   */
  findLeftTarget: (
    items: readonly CascaderNode[],
    expanded: readonly string[],
    position: number,
  ) => undefined | { parent: string; steps: number };
}
