import type { EventAttributeFieldsFragment } from "../../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What an attribute's color needs of its tree.
 */
export interface UseAttributeColorsResult {
  /**
   * Gives an attribute its field's color.
   */
  getAttributeColor: (attribute: EventAttributeFieldsFragment) => string;
}
