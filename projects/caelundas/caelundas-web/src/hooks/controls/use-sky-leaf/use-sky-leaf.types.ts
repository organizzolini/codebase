import type { SkySearchChange } from "../../calendar/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.types";
import type { ConstellationListing } from "../../calendar/use-night-sky/night-sky.types";
import type { NightSkyOverrides } from "../../calendar/use-night-sky/use-night-sky.types";

// 🏷️ Types

/**
 * Writes a pick from the Sky's options.
 */
export interface UseSkyLeafResult {
  /**
   * Writes a pick from the Sky's options: one figure shown or hidden, one setting set, or the sky put back to its default.
   */
  applySkyLeaf: (
    group: string,
    value: string,
    context: Readonly<{
      listing: readonly ConstellationListing[];
      onSkyChange: (change: SkySearchChange) => void;
      settings: NightSkyOverrides;
    }>,
  ) => void;
  // TODO: Declare what the hook returns.
}
