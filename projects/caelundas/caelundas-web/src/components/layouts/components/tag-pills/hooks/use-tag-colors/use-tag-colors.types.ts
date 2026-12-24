import type { EventTagFieldsFragment } from "../../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What a tag's color needs of its tree.
 */
export interface UseTagColorsResult {
  /**
   * Gives a tag its field's color.
   */
  getTagColor: (tag: EventTagFieldsFragment) => string;
}
