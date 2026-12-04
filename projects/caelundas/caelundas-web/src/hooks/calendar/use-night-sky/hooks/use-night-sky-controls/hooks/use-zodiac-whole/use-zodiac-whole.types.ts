import type { ConstellationListing } from "../../../../night-sky.types";
import type { UseNightSkyInputResult } from "../../../use-night-sky-input/use-night-sky-input.types";
import type {
  SkyParameterKey,
  SkySearchChange,
} from "../../night-sky-controls.types";

// 🏷️ Types

/** What the hook takes from the night sky's input. */
export interface UseZodiacWholeDependencies {
  normalizeConstellationName: UseNightSkyInputResult["normalizeConstellationName"];
}

/**
 * Holds toVisibilityChange, isDefault, toSkyParameterChange, toResetChange, listShownFigures, isZodiacWhole.
 */
export interface UseZodiacWholeResult {
  /**
   * Whether every figure of the zodiac is among those shown.
   */
  isZodiacWhole: (
    shown: ReadonlySet<string>,
    listing: readonly ConstellationListing[],
  ) => boolean;
  /**
   * The names of the constellations a choice of figures draws.
   */
  listShownFigures: (
    words: readonly string[],
    listing: readonly ConstellationListing[],
  ) => Set<string>;
  /**
   * The change the Default button makes: every key the menu sets, removed.
   */
  toResetChange: () => SkySearchChange;
  /**
   * The change that writes one setting, or removes it when it is set back to its default, so a link names only what differs.
   */
  toSkyParameterChange: (
    key: SkyParameterKey,
    value: number | string,
  ) => SkySearchChange;
  /**
   * The change that shows the sky, by removing `skyfield`, or hides it with `skyfield=off`.
   */
  toVisibilityChange: (visible: boolean) => SkySearchChange;
  // TODO: Declare what the hook returns.
}
