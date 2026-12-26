import type { EventAttributeFieldsFragment } from "../../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * The height of an event row.
 */
export interface UseEventRowHeightResult {
  /**
   * Height of a row `width` pixels wide holding these attributes.
   */
  getEventRowHeight: (
    attributes: readonly EventAttributeFieldsFragment[],
    width: number,
  ) => number;
}
