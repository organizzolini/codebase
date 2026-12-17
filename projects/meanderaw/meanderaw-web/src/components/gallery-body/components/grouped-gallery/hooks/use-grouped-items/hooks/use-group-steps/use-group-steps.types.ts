import type { GroupField } from "../../../../../../../gallery-controls/hooks/use-gallery-search/use-gallery-search.types";
import type { GalleryMeander } from "../../../../../../../gallery-controls/hooks/use-meanders/use-meanders.types";
import type { GroupStep } from "../../../../grouped-gallery.types";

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
