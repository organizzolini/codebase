import type { BranchState } from "../../../../../components/calendar-query/query-cascader/query-cascader.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * Holds listDrawnRows, findLeftTarget, coverOf.
 */
export interface UseCascaderCoverResult {
  /**
   * Whether the rows directly beneath a node.
   */
  coverOf: (
    node: CascaderNode,
    states: ReadonlyMap<string, BranchState>,
  ) => "covered" | "empty" | "uncovered";
  /**
   * What Left does on a row: close it when open.
   */
  findLeftTarget: (
    items: readonly CascaderNode[],
    expanded: readonly string[],
    position: number,
  ) => undefined | { parent: string; steps: number };
  // TODO: Declare what the hook returns.
}
