import type {
  SkyfieldFrame,
  SkyPoint,
} from "../../../../use-skyfield-view.types";

// 🏷️ Types

/**
 * A turn of the sky in the plane of a meridian.
 */
export interface SkyTurn {
  /**
   * How far north of the equator the point it lowers there is.
   */
  angleDegrees: number;
  /**
   * The right ascension of that point.
   */
  meridianDegrees: number;
}

/**
 * What useSkyfieldOrientation returns.
 */
export interface UseSkyfieldOrientationResult {
  /**
   * Points as vectors down the window, east and to the pole.
   */
  aimVectors: (frame: SkyfieldFrame, coordinates: Float64Array) => Float64Array;
  /**
   * The sky point a map reads at a place.
   */
  restorePoint: (frame: SkyfieldFrame, point: SkyPoint) => SkyPoint;
  /**
   * Coordinates along the ecliptic, or the same array if not tilted.
   */
  tiltCoordinates: (
    frame: SkyfieldFrame,
    coordinates: Float64Array,
  ) => Float64Array;
}
