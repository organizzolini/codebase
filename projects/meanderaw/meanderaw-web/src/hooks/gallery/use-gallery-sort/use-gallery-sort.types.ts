import type { PickerField } from "../../../components/gallery/gallery-cascader/gallery-cascader.types";
import type { GalleryCharacteristic } from "../../../components/gallery/meander-gallery/meanders-api.types";
import type { SortEntry } from "../../use-gallery-search/use-gallery-search.types";

// 🏷️ Types

/**
 * Builds the sort fields, flips a sort and toggles a field.
 */
export interface UseGallerySortResult {
  /**
   * Builds the checklist's fields: the shape fields, then the catalog.
   */
  createSortFields: (
    characteristics: readonly GalleryCharacteristic[],
  ) => PickerField[];
  /**
   * Flips the direction of the sort at a place.
   */
  reverseSort: (sorts: readonly SortEntry[], index: number) => SortEntry[];
  /**
   * Adds a field ascending at the end, or removes it.
   */
  toggleSort: (sorts: readonly SortEntry[], key: string) => SortEntry[];
  // TODO: Declare what the hook returns.
}
