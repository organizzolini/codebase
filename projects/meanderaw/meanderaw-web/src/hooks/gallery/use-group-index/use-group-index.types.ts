import type { GroupExtent } from "../../../components/gallery/grouped-gallery/grouped-gallery.types";
import type { GalleryGroup } from "../../../components/gallery/meander-gallery/meanders-api.types";

// 🏷️ Types

/**
 * Notes each group's count and start by its header id.
 */
export interface UseGroupIndexResult {
  /**
   * Notes each group's exact count, and how many meanders come before it.
   */
  indexGroups: (groups: readonly GalleryGroup[]) => Map<string, GroupExtent>;
  // TODO: Declare what the hook returns.
}
