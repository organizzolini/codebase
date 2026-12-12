import type { EventTagFieldsFragment } from "../../../../../../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What a tag's color needs of its tree.
 */
export interface UseCalendarTagColorsResult {
  /**
   * Gives a tag its tree's color, one per root.
   */
  getTagColor: (tag: EventTagFieldsFragment) => string;
}
