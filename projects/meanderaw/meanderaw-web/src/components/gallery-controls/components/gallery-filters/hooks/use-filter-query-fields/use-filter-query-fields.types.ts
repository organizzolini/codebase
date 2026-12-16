import type {
  FilterField,
  GalleryFilterField,
} from "../../../../gallery-controls.types";

// 🏷️ Types

/**
 * Builds the Filters fields the query editor offers.
 */
export interface UseFilterQueryFieldsResult {
  /**
   * Builds the Filters fields: a branch per category, shape first.
   */
  createFilterQueryFields: (
    fields: readonly FilterField[],
  ) => GalleryFilterField[];
  // TODO: Declare what the hook returns.
}
