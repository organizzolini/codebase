import type { SkyfieldParameters } from "../../../use-skyfield-parameters/use-skyfield-parameters.types";
import type { SkyfieldCameraPose } from "../../../use-skyfield/skyfield.types";

// 🏷️ Types

/**
 * What useSkyfieldGeometry returns.
 */
export interface UseSkyfieldGeometryResult {
  /**
   * Keeps a hover card inside the viewport.
   */
  clampCardPosition: (x: number, y: number) => { left: number; top: number };
  /**
   * Clamps a number to a range.
   */
  clampNumber: (value: number, minimum: number, maximum: number) => number;
  /**
   * Local sidereal time in degrees.
   */
  computeSiderealDegrees: (timeMs: number, longitudeDegrees: number) => number;
  /**
   * The Sun's right ascension in degrees.
   */
  computeSunAscensionDegrees: (timeMs: number) => number;
  /**
   * Converts an ecliptic longitude to equatorial coordinates.
   */
  eclipticToEquatorial: (longitudeDegrees: number) => {
    declinationDegrees: number;
    rightAscensionHours: number;
  };
  /**
   * Rounds an angle to one decimal place.
   */
  roundAngle: (value: number) => number;
  /**
   * A camera pose as link keys.
   */
  toPoseSearch: (
    pose: Readonly<SkyfieldCameraPose>,
  ) => Partial<SkyfieldParameters>;
  /**
   * Wraps a longitude into (-180, 180].
   */
  wrapLongitude: (degrees: number) => number;
}
