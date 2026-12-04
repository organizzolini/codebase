import type { NightSkyInput } from "../../../../../../../graphql/generated/operations";
import type {
  NightSkyDrawing,
  NightSkyOverrides,
} from "../../../../use-night-sky.types";
import type { WindowSize } from "../../../use-window-size/use-window-size.types";
import type { z } from "zod";

// 🏷️ Types

/**
 * Holds toNightSkyInput, toNightSkyDrawing, subscribeToReducedMotion, readNumber, normalizeConstellationName, readConstellationNames.
 */
export interface UseConstellationNamesResult {
  /**
   * A constellation's name as a link writes it: lower case, with spaces and hyphens as underscores, so `Ursa Major` is `ursa_major`.
   */
  normalizeConstellationName: (name: string) => string;
  /**
   * Reads `skyfield.constellations`: a comma list of names, `all`, `zodiac` or `none`; absent means all of them, `none` or empty no figure.
   */
  readConstellationNames: (value: unknown) => readonly string[];
  /**
   * Reads a number the schema accepts, or the fallback.
   */
  readNumber: (value: unknown, schema: z.ZodNumber, fallback: number) => number;
  /**
   * Calls back when the preference changes, in the shape `useSyncExternalStore` subscribes with, returning how to stop.
   */
  subscribeToReducedMotion: (onChange: () => void) => () => void;
  /**
   * The link's settings but its opacities, which the page applies, so an opacity change leaves the sky as it is.
   */
  toNightSkyDrawing: (overrides: NightSkyOverrides) => NightSkyDrawing;
  /**
   * Writes the backdrop's settings as the API's night sky input; no figure is `none`, and the moment is left out for now.
   */
  toNightSkyInput: (
    overrides: NightSkyDrawing,
    view: Readonly<{ size: WindowSize; still: boolean }>,
  ) => NightSkyInput;
  // TODO: Declare what the hook returns.
}
