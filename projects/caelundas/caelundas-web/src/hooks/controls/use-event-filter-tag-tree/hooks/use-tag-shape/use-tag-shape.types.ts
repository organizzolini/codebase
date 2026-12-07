import type { TagShape } from "../../../../../components/controls/filter-tag-editor/event-filter-tag-tree.types";
import type { NodeRelation } from "../../../../../components/controls/node-menu/node-menu.types";
import type { FilterOption } from "@codebase/presentation";

// 🏷️ Types

/**
 * What the tree hooks read of the tags' shape.
 */
export interface UseTagShapeResult {
  /**
   * Lists the tags with none beneath them in the subtree at an index.
   */
  leafIdsIn: (
    items: readonly FilterOption[],
    shape: TagShape,
    index: number,
  ) => Set<string>;
  /**
   * Finds where each tag's own tags end, and which tags have none.
   */
  measureTags: (items: readonly FilterOption[]) => TagShape;
  /**
   * Reads a number from a list filled to that index.
   */
  numberAt: (list: readonly number[], index: number) => number;
  /**
   * Lists the ids a tag's children, descendants and leaves offer to pick.
   */
  readTagRelations: (
    items: readonly FilterOption[],
    shape: TagShape,
    start: number,
  ) => Record<NodeRelation, string[]>;
}
