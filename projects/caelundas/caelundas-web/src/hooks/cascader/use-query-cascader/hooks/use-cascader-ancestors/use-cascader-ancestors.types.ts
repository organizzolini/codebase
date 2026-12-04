import type { UseCascaderCoverResult } from "../use-cascader-cover/use-cascader-cover.types";
import type { UseCascaderOrderResult } from "../use-cascader-order/use-cascader-order.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/** What the hook takes from the hooks beside it. */
export interface UseCascaderAncestorsDependencies {
  coverOf: UseCascaderCoverResult["coverOf"];
  listPostOrder: UseCascaderOrderResult["listPostOrder"];
}

/**
 * Holds toState, findFullBranches, findCascaderItem, findAncestorValues.
 */
export interface UseCascaderAncestorsResult {
  /**
   * The values of the branches above each picked row, outermost first.
   */
  findAncestorValues: (
    items: readonly CascaderNode[],
    picked: readonly string[],
  ) => string[];
  /**
   * The row of a value, searched through every branch, or nothing.
   */
  findCascaderItem: (
    items: readonly CascaderNode[],
    value: string,
  ) => CascaderNode | undefined;
  /**
   * The branches shown ticked though their own value is not picked: those.
   */
  findFullBranches: (
    items: readonly CascaderNode[],
    value: readonly string[],
    isOffered: (node: CascaderNode) => boolean,
  ) => Set<string>;
  // TODO: Declare what the hook returns.
}
