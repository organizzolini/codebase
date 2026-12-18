import type { ParentContext } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items.types";
import type { NodeRelation } from "../../../../../use-node-menu/use-node-menu.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * What a list's parent rows read: their branch picks, and their box.
 */
export interface UseQueryMenuParentResult {
  /**
   * Each branch's rows that can be picked: children, descendants and leaves.
   */
  listBranchRelations: (
    items: readonly CascaderNode[],
    canPick: (node: CascaderNode) => boolean,
  ) => Map<string, Record<NodeRelation, string[]>>;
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
