import type { FilterField } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.types";
import type {
  FilterLink,
  GalleryFilterQuery,
} from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.types";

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
