import type { Body, Node } from "../caelundas/caelundas.types";
import type {
  AzimuthElevationEphemeris,
  CoordinateEphemeris,
  DistanceEphemeris,
  IlluminationEphemeris,
} from "./ephemeris.types";
import type { Moment } from "moment-timezone";

// 🏷️ Types

/**
 * Minute-by-minute ephemeris data for one body, filled before conversion.
 */
export interface EphemerisAccumulators {
  readonly azimuthElevationEphemeris: AzimuthElevationEphemeris;
  readonly coordinateEphemeris: CoordinateEphemeris;
  readonly distanceEphemeris: DistanceEphemeris;
  readonly illuminationEphemeris: IlluminationEphemeris;
}

/**
 * Tuples collected during single-pass computation, later converted to by-body maps.
 */
export interface EphemerisEntries {
  readonly azimuthEntries: [Body, AzimuthElevationEphemeris][];
  readonly coordinateEntries: [Body, CoordinateEphemeris][];
  readonly distanceEntries: [Body, DistanceEphemeris][];
  readonly illuminationEntries: [Body, IlluminationEphemeris][];
}

/**
 * Which bodies need each feature, to skip unneeded work.
 */
export interface EphemerisFeatureSets {
  readonly azimuthElevationSet: Set<Body>;
  readonly distanceSet: Set<Body>;
  readonly illuminationSet: Set<Body>;
}

/**
 * Result of converting a UTC date to Julian Day numbers.
 */
export interface JulianDays {
  readonly julianDayEphemerisTime: number;
  readonly julianDayUniversalTime: number;
}

/**
 * Arguments for minute-level coordinate and feature computations.
 */
export interface NonNodeBodyMinuteProcessingArguments {
  readonly accumulators: EphemerisAccumulators;
  readonly body: Exclude<Body, Node>;
  readonly date: Moment;
  readonly needsAzimuth: boolean;
  readonly needsDistance: boolean;
  readonly needsIllumination: boolean;
  readonly observerLatitude: number;
  readonly observerLongitude: number;
  readonly swissEphemerisConstant: number;
}
