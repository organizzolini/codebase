import type { FilterField } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.types";
import type {
  FilterLink,
  GalleryFilterQuery,
} from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.types";

// 🏷️ Types

/**
 * Reads the Filters tree as the link holds it, and counts its rules.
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
