import type { GroupField } from "../../../components/gallery/gallery-group-by/gallery-group-by.types";
import type { GroupStep } from "../../../components/gallery/grouped-gallery/grouped-gallery.types";
import type { GalleryMeander } from "../../../components/gallery/meander-gallery/meanders-api.types";

// 🏷️ Types

/**
 * Reads the levels a meander falls under.
 */
export interface UseGroupStepsResult {
  /**
   * Words a key as a person reads it.
   */
  describeKey: (field: GroupField | undefined, value: string) => string;
  /**
   * The levels a meander falls under, outermost first, each.
   */
  readSteps: (
    meander: GalleryMeander,
    grouping: readonly string[],
    fields: readonly GroupField[],
  ) => GroupStep[];
  // TODO: Declare what the hook returns.
}
