import type { EventTagFieldsFragment } from "../../../../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * The height of an event row.
 */
export interface UseEventRowHeightResult {
  /**
   * Height of a row `width` pixels wide holding these tags.
   */
  getEventRowHeight: (
    tags: readonly EventTagFieldsFragment[],
    width: number,
  ) => number;
}
