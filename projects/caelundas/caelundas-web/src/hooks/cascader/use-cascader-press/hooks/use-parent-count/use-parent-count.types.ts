import type { ParentContext } from "../../../../../components/calendar-query/query-cascader/query-cascader.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * Holds toggleParentBox, toBoxState, toCountBadge.
 */
export interface UseParentCountResult {
  /**
   * A parent's box state: ticked when the parent is itself picked.
   */
  toBoxState: (
    node: CascaderNode,
    context: Readonly<ParentContext>,
  ) => "checked" | "empty";
  /**
   * The chip right of a parent counting leaves picked over all.
   */
  toCountBadge: (picked: number, total: number) => ReactNode;
  /**
   * The picks after a press on a parent's box.
   */
  toggleParentBox: (
    node: CascaderNode,
    context: Readonly<ParentContext>,
  ) => string[];
  // TODO: Declare what the hook returns.
}
