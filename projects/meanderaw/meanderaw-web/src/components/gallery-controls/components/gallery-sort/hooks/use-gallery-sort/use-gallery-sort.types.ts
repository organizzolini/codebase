import type { SortEntry } from "../../../../../../hooks/use-gallery-search/use-gallery-search.types";
import type { GalleryCharacteristic } from "../../../../../meanders-api/meanders-api.types";
import type { PickerField } from "../../../../../sequence-model/sequence-model.types";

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
