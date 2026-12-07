import type { SkySearchChange } from "../../../../skyfield/use-skyfield/hooks/use-skyfield-controls/skyfield-controls.types";
import type { ConstellationListing } from "../../../../skyfield/use-skyfield/skyfield.types";
import type { SkyfieldOverrides } from "../../../../skyfield/use-skyfield/use-skyfield.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * What the Display list reads and writes of the Sky's options.
 */
export interface UseCalendarDisplaySkyResult {
  /**
   * Writes a pick from the Sky's options to the link.
   */
  applySkyLeaf: (
    group: string,
    value: string,
    context: Readonly<{
      listing: readonly ConstellationListing[];
      onSkyChange: (change: SkySearchChange) => void;
      settings: SkyfieldOverrides;
    }>,
  ) => void;
  /**
   * The Sky's options: whether it shows, which figures, and each setting.
   */
  createSkyItems: (listing: readonly ConstellationListing[]) => CascaderNode[];
  /**
   * What to tick for the sky: its switches, figures and settings.
   */
  toSkyValue: (
    settings: SkyfieldOverrides,
    listing: readonly ConstellationListing[],
  ) => string[];
}
