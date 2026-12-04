import type { CalendarSearch } from "../../../../../use-calendar-search/calendar-search.types";
import type { NightSkyOverrides } from "../../../../use-night-sky.types";
import type { UseNightSkyColorsResult } from "../../../use-night-sky-colors/use-night-sky-colors.types";
import type { UseConstellationNamesResult } from "../use-night-sky-drawing/use-night-sky-drawing.types";
import type { UseStrokesResult } from "../use-strokes/use-strokes.types";

// 🏷️ Types

/** What the hook takes from the hooks beside it. */
export interface UseNightSkyOverridesDependencies {
  clampNumber: UseStrokesResult["clampNumber"];
  normalizeHexadecimalColor: UseNightSkyColorsResult["normalizeHexadecimalColor"];
  readConstellationNames: UseConstellationNamesResult["readConstellationNames"];
  readNumber: UseConstellationNamesResult["readNumber"];
  readStrokes: UseStrokesResult["readStrokes"];
}

/**
 * Holds readNightSkyOverrides, omitOldSkyKeys, isReducedMotion.
 */
export interface UseReducedMotionResult {
  /**
   * Whether the page asks for reduced motion.
   */
  isReducedMotion: () => boolean;
  /**
   * A link without the old `sky` spelling of the skyfield keys, so a write leaves only the new.
   */
  omitOldSkyKeys: (search: Partial<CalendarSearch>) => Partial<CalendarSearch>;
  /**
   * Reads the backdrop's settings from the link; a key that does not parse falls back to its default.
   */
  readNightSkyOverrides: (
    search: Readonly<Record<string, unknown>>,
  ) => NightSkyOverrides;
  // TODO: Declare what the hook returns.
}
