import type { GroupField } from "../../../../../gallery-controls/hooks/use-gallery-search/use-gallery-search.types";
import type { GalleryMeander } from "../../../../../gallery-controls/hooks/use-meanders/use-meanders.types";
import type { GroupedItem, GroupExtent } from "../../grouped-gallery.types";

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
