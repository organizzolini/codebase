import type { ParentContext } from "../../../../../components/calendar-query/query-cascader/query-cascader.types";
import type { UseParentCountResult } from "../use-parent-count/use-parent-count.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/** What the hook takes from the hooks beside it. */
export interface UseParentRowDependencies {
  toBoxState: UseParentCountResult["toBoxState"];
  toCountBadge: UseParentCountResult["toCountBadge"];
  toggleParentBox: UseParentCountResult["toggleParentBox"];
}

/**
 * Holds toParentItems, toParentRow.
 */
export interface UseParentRowResult {
  /**
   * The rows with a box at every parent's head.
   */
  toParentItems: (
    items: readonly CascaderNode[],
    context: Readonly<ParentContext>,
  ) => CascaderNode[];
  // TODO: Declare what the hook returns.
}
