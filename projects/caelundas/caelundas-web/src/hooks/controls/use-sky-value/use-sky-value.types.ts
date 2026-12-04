import type { ConstellationListing } from "../../calendar/use-night-sky/night-sky.types";
import type { NightSkyOverrides } from "../../calendar/use-night-sky/use-night-sky.types";

// 🏷️ Types

/**
 * What the Sky's list ticks.
 */
export interface UseSkyValueResult {
  /**
   * What to tick for the sky: its switches, the figures drawn, each setting's nearest value and each color it is set to.
   */
  toSkyValue: (
    settings: NightSkyOverrides,
    listing: readonly ConstellationListing[],
  ) => string[];
  // TODO: Declare what the hook returns.
}
