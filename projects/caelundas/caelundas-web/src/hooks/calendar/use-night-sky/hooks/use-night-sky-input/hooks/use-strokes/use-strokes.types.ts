import type { NightSkyOverrides } from "../../../../use-night-sky.types";
import type { UseNightSkyColorsResult } from "../../../use-night-sky-colors/use-night-sky-colors.types";

// 🏷️ Types

/** What the hook takes from the hooks beside it. */
export interface UseStrokesDependencies {
  normalizeHexadecimalColor: UseNightSkyColorsResult["normalizeHexadecimalColor"];
}

/**
 * Holds isHexadecimalColor, isFiniteNumber, clampNumber, readStroke, readStrokes.
 */
export interface UseStrokesResult {
  /**
   * Reads a number clamped to a range, or the fallback for anything else.
   */
  clampNumber: (
    value: unknown,
    range: { maximum: number; minimum: number },
    fallback: number,
  ) => number;
  /**
   * Reads how the figures and the ecliptic are stroked, naming every key the link gives a value it cannot read.
   */
  readStrokes: (
    search: Readonly<Record<string, unknown>>,
  ) => Pick<
    NightSkyOverrides,
    | "eclipticColor"
    | "eclipticOpacity"
    | "eclipticWidth"
    | "lineColor"
    | "lineOpacity"
    | "lineWidth"
    | "rejectedKeys"
  >;
  // TODO: Declare what the hook returns.
}
