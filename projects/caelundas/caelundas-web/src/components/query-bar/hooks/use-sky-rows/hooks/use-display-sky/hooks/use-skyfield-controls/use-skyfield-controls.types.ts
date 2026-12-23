import type { ConstellationListing } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.types";
import type {
  SkyParameterKey,
  SkySearchChange,
} from "./skyfield-controls.types";

// 🏷️ Types

/**
 * What the Sky's controls write to the link.
 */
export interface UseSkyfieldControlsResult {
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
   * The change that draws the constellation boundaries, or removes the key to hide them.
   */
  toBoundariesChange: (visible: boolean) => SkySearchChange;
  /**
   * The change that writes a choice of figures; `all`, the default, is removed.
   */
  toConstellationsChange: (words: readonly string[]) => SkySearchChange;
  /**
   * The change that hides the ecliptic, or removes the key to draw it.
   */
  toEclipticChange: (visible: boolean) => SkySearchChange;
  /**
   * Shows or hides one figure among those chosen, naming the choice tersely.
   */
  toggleFigure: (
    words: readonly string[],
    listing: readonly ConstellationListing[],
    name: string,
  ) => string[];
  /**
   * The change that hides the constellation lines, or removes the key to draw them.
   */
  toLinesChange: (visible: boolean) => SkySearchChange;
  /**
   * The change the Default button makes: every key the menu sets, removed.
   */
  toResetChange: () => SkySearchChange;
  /**
   * The change that writes one setting, removed when set back to its default.
   */
  toSkyParameterChange: (
    key: SkyParameterKey,
    value: number | string,
  ) => SkySearchChange;
  /**
   * The change that shows the sky, or hides it with `skyfield=off`.
   */
  toVisibilityChange: (visible: boolean) => SkySearchChange;
}
