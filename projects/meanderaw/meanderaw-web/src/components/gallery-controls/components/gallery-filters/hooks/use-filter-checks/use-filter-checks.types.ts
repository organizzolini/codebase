import type {
  FilterField,
  FilterLink,
  GalleryFilterQuery,
} from "../../../../gallery-controls.types";

// 🏷️ Types

/**
 * Checks a query or a link.
 */
export interface UseFilterChecksResult {
  /**
   * Whether an edit may land: rows and repeats once each.
   */
  isQueryAllowed: (
    query: GalleryFilterQuery,
    fields: readonly FilterField[],
  ) => boolean;
  /**
   * Whether two links hold the same filter, rows rule and repeats.
   */
  isSameFilterLink: (left: FilterLink, right: FilterLink) => boolean;
  // TODO: Declare what the hook returns.
}
