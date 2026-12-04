import type { PickerField } from "../../../components/gallery/gallery-cascader/gallery-cascader.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * Builds the cascader's tree of fields.
 */
export interface UseFieldNodesResult {
  /**
   * Builds the cascader's tree: a branch per category, shape first.
   */
  createFieldNodes: (fields: readonly PickerField[]) => CascaderNode[];
  // TODO: Declare what the hook returns.
}
