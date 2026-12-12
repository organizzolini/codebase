import type { GalleryMeander } from "../../../../../../../meanders-api/meanders-api.types";
import type { GroupField } from "../../../../../../../sequence-model/sequence-model.types";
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
