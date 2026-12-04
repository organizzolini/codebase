import type { GroupField } from "../../../components/gallery/gallery-group-by/gallery-group-by.types";
import type {
  GroupedItem,
  GroupExtent,
} from "../../../components/gallery/grouped-gallery/grouped-gallery.types";
import type { GalleryMeander } from "../../../components/gallery/meander-gallery/meanders-api.types";

// 🏷️ Types

/**
 * Lays meanders out as cards under group headers.
 */
export interface UseGroupedItemsResult {
  /**
   * Lays the meanders out as one flat list: rows of cards.
   */
  buildGroupedItems: (
    meanders: readonly GalleryMeander[],
    context: Readonly<{
      extents: ReadonlyMap<string, GroupExtent>;
      fields: readonly GroupField[];
      grouping: readonly string[];
      /** How many meanders come before the first of these, over every page. */
      offset: number;
    }>,
  ) => GroupedItem[];
  // TODO: Declare what the hook returns.
}
