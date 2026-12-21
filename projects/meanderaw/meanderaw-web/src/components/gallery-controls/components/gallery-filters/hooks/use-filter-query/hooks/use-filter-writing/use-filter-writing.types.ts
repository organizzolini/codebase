import type {
  FilterField,
  FilterLink,
  GalleryFilterQuery,
} from "../../../../../../gallery-controls.types";

// 🏷️ Types

/**
 * Builds the Filters tree a link stands for.
 */
export interface UseFilterWritingResult {
  /**
   * Builds the Filters tree the link stands for: rows, repeats.
   */
  toFilterQuery: (
    link: FilterLink,
    fields: readonly FilterField[],
  ) => GalleryFilterQuery;
  // TODO: Declare what the hook returns.
}
