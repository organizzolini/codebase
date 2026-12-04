import type { NodeRelation } from "../node-menu/node-menu.types";
// 🏷️ Types
import type { CascaderNode } from "@codebase/presentation";

/** The row values beneath each branch, by relation. */
export type BranchRelations = ReadonlyMap<
  string,
  Readonly<Record<NodeRelation, readonly string[]>>
>;

/** A branch's state: all rows ticked, none can be, or some not. */
export type BranchState = "full" | "none" | "open";

/** What a parent's rows read from: its leaves and the picks. */
export interface ParentContext {
  /**
   * Whether a parent is a pick of its own.
   */
  canPick: (node: CascaderNode) => boolean;
  leaves: ReadonlyMap<string, readonly string[]>;
  onValueChange: (value: string[]) => void;
  /**
   * Whether each parent also has a split button.
   */
  split: boolean;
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
