import type { ConstellationListing } from "../../night-sky.types";
import type { UseNightSkyInputResult } from "../use-night-sky-input/use-night-sky-input.types";
import type {
  SkyParameterKey,
  SkySearchChange,
} from "./night-sky-controls.types";

// 🏷️ Types

/** What the hook takes from the night sky's input. */
export interface UseNightSkyControlsDependencies {
  normalizeConstellationName: UseNightSkyInputResult["normalizeConstellationName"];
}

/**
 * Changes the sky's settings and its figures.
 */
export interface UseNightSkyControlsResult {
  /**
   * The names of the constellations a choice of figures draws.
   */
  listShownFigures: (
    words: readonly string[],
    listing: readonly ConstellationListing[],
  ) => Set<string>;
  /**
   * Rounds a slider's value to the decimals of its step.
   */
  roundToStep: (value: number, step: number) => number;
  /**
   * The change that writes a choice of figures: removed for `all`.
   */
  toConstellationsChange: (words: readonly string[]) => SkySearchChange;
  /**
   * The change that hides the ecliptic, with `skyfield.ecliptic=false`.
   */
  toEclipticChange: (visible: boolean) => SkySearchChange;
  /**
   * Shows or hides one constellation's figure among those chosen.
   */
  toggleFigure: (
    words: readonly string[],
    listing: readonly ConstellationListing[],
    name: string,
  ) => string[];
  /**
   * The change the Default button makes: every key the menu sets, removed.
   */
  toResetChange: () => SkySearchChange;
  /**
   * The change that writes one setting.
   */
  toSkyParameterChange: (
    key: SkyParameterKey,
    value: number | string,
  ) => SkySearchChange;
  /**
   * The change that shows the sky, by removing `skyfield`, or hides it.
   */
  toVisibilityChange: (visible: boolean) => SkySearchChange;
  // TODO: Declare what the hook returns.
}
