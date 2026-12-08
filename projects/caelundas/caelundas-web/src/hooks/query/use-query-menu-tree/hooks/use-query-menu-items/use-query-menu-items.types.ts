import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/** A branch's state: all rows ticked, none can be, or some not. */
export type BranchState = "full" | "none" | "open";

/** What a parent's rows read: its pick state and the picks. */
export interface ParentContext {
  /**
   * Whether a parent is a pick of its own.
   */
  canPick: (node: CascaderNode) => boolean;
  onValueChange: (value: string[]) => void;
  value: readonly string[];
}

/** How a list of several picks reads and settles them. */
export interface PickModel {
  /**
   * Whether a row is offered a box: a row that can be picked, or a branch above one.
   */
  isOffered: (node: CascaderNode) => boolean;
  /**
   * Which rows can be picked, as the list is told.
   */
  selectable: "any" | "leaf" | ((node: CascaderNode) => boolean);
  /**
   * The picks after a press, with the rows a branch's box stands for in its place.
   */
  settle: (next: readonly string[]) => string[];
  /**
   * The values to draw ticked: the picks, and each branch whose rows are all picked.
   */
  shown: string[];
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
   * Which rows can be picked: the ones named, every row for a cascade, else leaves.
   */
  resolveSelectable: (
    cascade: boolean,
    selectable: ((node: CascaderNode) => boolean) | undefined,
  ) => "any" | "leaf" | ((node: CascaderNode) => boolean);
}
