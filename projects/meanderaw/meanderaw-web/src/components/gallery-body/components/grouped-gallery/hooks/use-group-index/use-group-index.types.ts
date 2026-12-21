import type { GalleryGroup } from "../../../../../gallery-controls/hooks/use-meanders/use-meanders.types";
import type { GroupExtent } from "../../grouped-gallery.types";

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
