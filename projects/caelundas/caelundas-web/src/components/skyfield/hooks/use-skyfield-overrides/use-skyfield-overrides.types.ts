import type { SkyfieldPole } from "../use-skyfield/skyfield.types";
import type { SkyfieldOverrides } from "../use-skyfield/use-skyfield.types";

// 🏷️ Types

/**
 * How the backdrop's settings are read from the link.
 */
export interface UseSkyfieldOverridesResult {
  /**
   * Reads the settings from the link; a key that does not parse falls back.
   */
  readSkyfieldOverrides: (
    search: Readonly<Record<string, unknown>>,
  ) => SkyfieldOverrides;
  /**
   * The pole a latitude sees.
   */
  seePole: (latitudeDegrees: number) => SkyfieldPole;
}
