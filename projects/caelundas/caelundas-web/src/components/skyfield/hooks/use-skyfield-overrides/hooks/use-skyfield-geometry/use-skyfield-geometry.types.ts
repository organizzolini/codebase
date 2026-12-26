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
   * Wraps a longitude into (-180, 180].
   */
  wrapLongitude: (degrees: number) => number;
}
