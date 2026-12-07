import type { FilterGroup } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.types";
import type {
  GalleryView,
  SortEntry,
} from "../../use-gallery-search/use-gallery-search.types";

// 🏷️ Types

/**
 * Counts the gallery's columns and lists its active keys.
 */
export interface UseMeanderGalleryResult {
  /**
   * How many cards fit a row.
   */
  getColumnCount: (width: number, view: GalleryView) => number;
  /**
   * Lists each key the page is grouped, sorted or filtered by, once.
   */
  listActiveKeys: (
    request: Readonly<{
      filter: FilterGroup | undefined;
      grouping: readonly string[];
      sorts: readonly SortEntry[];
    }>,
  ) => string[];
  // TODO: Declare what the hook returns.
}
