import type { UseCascaderOrderResult } from "../use-cascader-order/use-cascader-order.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/** What the hook takes from the hooks beside it. */
export interface UseCascaderHiddenDependencies {
  listPostOrder: UseCascaderOrderResult["listPostOrder"];
  toExpansion: UseCascaderOrderResult["toExpansion"];
}

/**
 * Holds settleFullBranches, resolveSelectable, resolveExpansion, listOpenBranches, keepHiddenValues.
 */
export interface UseCascaderHiddenResult {
  /**
   * The values after a change.
   */
  keepHiddenValues: (
    next: readonly string[],
    previous: readonly string[],
    items: readonly CascaderNode[],
  ) => string[];
  /**
   * The branches open before any press: those the owner holds.
   */
  listOpenBranches: (
    expanded: readonly string[] | undefined,
    defaultExpanded: readonly string[] | undefined,
  ) => string[];
  /**
   * The expansion props: always controlled by the owner's state.
   */
  resolveExpansion: (
    mode: "columns" | "drill" | "tree",
    context: Readonly<{
      current: readonly string[];
      defaultExpanded: readonly string[] | undefined;
      expanded: readonly string[] | undefined;
      onExpandedChange: ((expanded: string[]) => void) | undefined;
      update: (expanded: string[]) => void;
    }>,
  ) => ReturnType<UseCascaderOrderResult["toExpansion"]>;
  /**
   * Which rows can be picked: the ones named.
   */
  resolveSelectable: (
    cascade: boolean,
    selectable: ((node: CascaderNode) => boolean) | undefined,
  ) => "any" | "leaf" | ((node: CascaderNode) => boolean);
  /**
   * The values to keep after a change: full branches go back out.
   */
  settleFullBranches: (
    next: readonly string[],
    full: ReadonlySet<string>,
    context: Readonly<{
      isOffered: (node: CascaderNode) => boolean;
      items: readonly CascaderNode[];
    }>,
  ) => string[];
  // TODO: Declare what the hook returns.
}
