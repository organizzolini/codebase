import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * The expansion props of a cascader, leaving out the ones not given.
 */
export interface CascaderExpansion {
  /**
   * Values of the branches open at first.
   */
  defaultExpanded?: string[];
  /**
   * Values of the branches open, when the owner keeps them.
   */
  expanded?: string[];
  /**
   * Called with the branches open after one opens or closes.
   */
  onExpandedChange?: (expanded: string[]) => void;
}

/**
 * What a cascader's rows, picks and expansion are read from.
 */
export interface UseQueryMenuItemsResult {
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
   * The values after a change, with earlier ones the list does not offer kept.
   */
  keepHiddenValues: (
    next: readonly string[],
    previous: readonly string[],
    items: readonly CascaderNode[],
  ) => string[];
  /**
   * The branches open before any press: the owner's, else those to open first.
   */
  listOpenBranches: (
    expanded: readonly string[] | undefined,
    defaultExpanded: readonly string[] | undefined,
  ) => string[];
  /**
   * The expansion props, always owner-controlled for a tree so Left can close.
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
  ) => CascaderExpansion;
  /**
   * Which rows can be picked: the ones named, every row for a cascade, else leaves.
   */
  resolveSelectable: (
    cascade: boolean,
    selectable: ((node: CascaderNode) => boolean) | undefined,
  ) => "any" | "leaf" | ((node: CascaderNode) => boolean);
  /**
   * The cascader's expansion props, leaving out the ones not given.
   */
  toExpansion: (
    defaultExpanded: readonly string[] | undefined,
    expanded: readonly string[] | undefined,
    onExpandedChange: ((expanded: string[]) => void) | undefined,
  ) => CascaderExpansion;
  /**
   * The rows a list draws: the items, as round radios when it picks one.
   */
  toRows: (
    items: readonly CascaderNode[],
    radio: boolean | undefined,
  ) => CascaderNode[];
}
