import type { FilterField } from "../../../../../filter-model/filter-model.types";
import type {
  FilterLink,
  GalleryFilterQuery,
} from "../../../../../filter-query/filter-query.types";

// 🏷️ Types

/**
 * Reads the Filters tree as the link holds it; counts rules.
 */
export interface UseFilterReadingResult {
  /**
   * Counts the finished rules of a tree the link would hold.
   */
  countActiveRules: (
    query: GalleryFilterQuery,
    fields: readonly FilterField[],
  ) => number;
  /**
   * Reads the Filters tree as the link holds it, rows.
   */
  fromFilterQuery: (
    query: GalleryFilterQuery,
    fields: readonly FilterField[],
  ) => FilterLink;
  // TODO: Declare what the hook returns.
}
