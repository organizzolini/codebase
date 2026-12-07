import type { FilterField } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.types";
import type {
  FilterLink,
  GalleryFilterQuery,
} from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.types";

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
