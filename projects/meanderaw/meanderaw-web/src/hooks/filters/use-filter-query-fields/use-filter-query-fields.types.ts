import type { FilterField } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.types";
import type { GalleryFilterField } from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.types";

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
