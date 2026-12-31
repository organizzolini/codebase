import type { UseSkyfieldProjectionResult } from "../../use-skyfield-projection.types";

// 🏷️ Types

/**
 * What a backdrop's scale is worked out from.
 */
export interface BackdropFit {
  /**
   * The window's height in pixels.
   */
  height: number;
  /**
   * An even grid's standard parallel.
   */
  standardParallelDegrees: number;
  /**
   * The window's width in pixels.
   */
  width: number;
  /**
   * How much closer than its usual size the map is drawn.
   */
  zoom: number;
}

/**
 * What useSkyfieldBackdrop returns.
 */
export type UseSkyfieldBackdropResult = Pick<
  UseSkyfieldProjectionResult,
  "computeBackdropView" | "computeTuningView" | "measurePixelsPerRadian"
>;
