import type { ConstellationListing } from "../../calendar/use-night-sky/night-sky.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * The Sky's options as the list draws them.
 */
export interface UseSkyItemsResult {
  /**
   * The Sky's options: whether it shows, which figures, and each setting as a few values to pick.
   */
  createSkyItems: (listing: readonly ConstellationListing[]) => CascaderNode[];
  // TODO: Declare what the hook returns.
}
