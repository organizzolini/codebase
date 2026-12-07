import type { PickerField } from "../../../components/gallery/gallery-cascader/gallery-cascader.types";

// 🏷️ Types

/**
 * Maps fields to their cascader trails.
 */
export interface UseCategoryTrailsResult {
  /**
   * Maps each field's key to its branches, outermost first: category.
   */
  createTrails: (
    fields: readonly Pick<PickerField, "category" | "key" | "label">[],
  ) => Map<string, string[]>;
  /**
   * Names a submatrix characteristic's sub-categories from its name: Letter, script, letter.
   */
  locateSubCategory: (name: string) => string[];
  /**
   * The branch ids along a trail, then the key.
   */
  toFieldPath: (trail: readonly string[], key: string) => string[];
  // TODO: Declare what the hook returns.
}
