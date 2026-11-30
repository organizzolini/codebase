// 🏷️ Types

import type { CascaderNode } from "@codebase/presentation";

/** A branch's state: all rows ticked, none can be, or some not. */
export type BranchState = "full" | "none" | "open";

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
