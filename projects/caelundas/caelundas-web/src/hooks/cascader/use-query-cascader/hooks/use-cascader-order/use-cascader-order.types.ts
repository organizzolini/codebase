import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * Holds toRadioItems, toRows, toExpansion, listPostOrder.
 */
export interface UseCascaderOrderResult {
  /**
   * Every node of the trees, each after the nodes beneath it.
   */
  listPostOrder: (items: readonly CascaderNode[]) => CascaderNode[];
  /**
   * The cascader's expansion props, leaving out the ones not given.
   */
  toExpansion: (
    defaultExpanded: readonly string[] | undefined,
    expanded: readonly string[] | undefined,
    onExpandedChange: ((expanded: string[]) => void) | undefined,
  ) => {
    defaultExpanded?: string[];
    expanded?: string[];
    onExpandedChange?: (expanded: string[]) => void;
  };
  /**
   * The rows marked to draw round radios, every branch beneath them too.
   */
  toRadioItems: (items: readonly CascaderNode[]) => CascaderNode[];
  /**
   * The rows a list draws: the items.
   */
  toRows: (
    items: readonly CascaderNode[],
    radio: boolean | undefined,
  ) => CascaderNode[];
  // TODO: Declare what the hook returns.
}
