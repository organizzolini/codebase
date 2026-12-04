import type { PickModel } from "../../../components/calendar-query/query-cascader/query-cascader.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * Builds a branch's split button and toggles its leaves.
 */
export interface UseCascaderSplitResult {
  /**
   * How many of a branch's leaves are picked.
   */
  countPicked: (leaves: readonly string[], value: readonly string[]) => number;
  /**
   * How a multi-pick list settles picks when a branch box is its.
   */
  createTagPickModel: (
    context: Readonly<{
      canPick: (node: CascaderNode) => boolean;
      value: readonly string[];
    }>,
  ) => PickModel;
  /**
   * Whether every leaf beneath a branch is picked; a branch.
   */
  isSplitFull: (leaves: readonly string[], value: readonly string[]) => boolean;
  /**
   * Each branch's leaves: rows that can be picked with none beneath.
   */
  listBranchLeaves: (
    items: readonly CascaderNode[],
    canPick: (node: CascaderNode) => boolean,
  ) => Map<string, string[]>;
  /**
   * The picks after a split button: all leaves picked.
   */
  toggleSplit: (
    leaves: readonly string[],
    value: readonly string[],
  ) => string[];
  /**
   * The rows with each parent's split button drawn right of its box.
   */
  toSplitItems: (
    items: readonly CascaderNode[],
    context: Readonly<{
      leaves: ReadonlyMap<string, readonly string[]>;
      onValueChange: (value: string[]) => void;
      value: readonly string[];
    }>,
  ) => CascaderNode[];
  // TODO: Declare what the hook returns.
}
