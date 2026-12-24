import type { ParentContext } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * What a list's parent rows read: their branch picks, and their box.
 */
export interface UseQueryMenuParentResult {
  /**
   * Each branch's offered rows with none beneath them.
   */
  listBranchLeaves: (
    items: readonly CascaderNode[],
    canPick: (node: CascaderNode) => boolean,
  ) => Map<string, string[]>;
  /**
   * A parent's box state: ticked when the parent itself is picked.
   */
  toBoxState: (
    node: CascaderNode,
    context: Readonly<ParentContext>,
  ) => "checked" | "empty";
  /**
   * The picks after a press on a parent's box.
   */
  toggleParentBox: (
    node: CascaderNode,
    context: Readonly<ParentContext>,
  ) => string[];
}
