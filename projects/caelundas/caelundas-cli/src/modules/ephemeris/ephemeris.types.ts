import type { Body, Node } from "../caelundas/caelundas.types";
import type { Moment } from "moment-timezone";

// 🏷️ Types

/**
 * Time-indexed topocentric horizon positions by ISO timestamp, for rise, set and culmination.
 */
export type AzimuthElevationEphemeris = Record<string, HorizonPosition>;

/**
 * Sun and Moon. Keep the copy in `caelundas.constants.ts` in step.
 */
export type AzimuthElevationEphemerisBody = Extract<Body, "moon" | "sun">;

/** Ecliptic longitude and latitude in degrees, by ISO timestamp. */
export type CoordinateEphemeris = Record<
  string,
  { latitude: number; longitude: number }
>;

/**
 * Bodies with coordinate ephemerides: planets, asteroids, comets, nodes.
 */
export type CoordinateEphemerisBody = Body;

/** [longitude, latitude] in degrees on the celestial sphere. */
export type Coordinates = [Longitude, Latitude];

/** Distance (AU) and radial speed (AU/day); positive while receding. */
export type DistanceEphemeris = Record<
  string,
  { distance: number; distanceSpeed: number }
>;

/**
 * Sun for apsides, Moon for parallax and semidiameter, and the inner planets.
 */
export type DistanceEphemerisBody = Extract<
  Body,
  "mars" | "mercury" | "moon" | "sun" | "venus"
>;

/**
 * Aggregated ephemeris data for all tracked bodies.
 */
export interface Ephemerides {
  azimuthElevationEphemerisByBody: Record<Body, AzimuthElevationEphemeris>;
  coordinateEphemerisByBody: Record<Body, CoordinateEphemeris>;
  distanceEphemerisByBody: Record<Body, DistanceEphemeris>;
  illuminationEphemerisByBody: Record<Body, IlluminationEphemeris>;
}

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
 * The bodies to compute each ephemeris feature for. A body with any feature is
 * also given coordinates, which the other features are computed beside.
 */
export interface EphemerisNeeds {
  azimuthElevationBodies: AzimuthElevationEphemerisBody[];
  coordinateBodies: Body[];
  distanceBodies: DistanceEphemerisBody[];
  illuminationBodies: IlluminationEphemerisBody[];
}

/** The bodies one detector family reads each ephemeris feature for. */
export interface FamilyEphemerisNeeds {
  azimuthElevation?: readonly AzimuthElevationEphemerisBody[];
  /** Coordinates beyond the bodies the other features name; `"all"` is every body. */
  coordinate?: "all" | readonly Body[];
  distance?: readonly DistanceEphemerisBody[];
  illumination?: readonly IlluminationEphemerisBody[];
}

/** Body's topocentric sky position for one observer at one minute. */
export interface HorizonPosition {
  /** Degrees from North, clockwise through East (0° North, 90° East, 180° South, 270° West). */
  azimuth: number;
  /** Topocentric apparent ecliptic latitude of date, degrees. */
  eclipticLatitude: number;
  /** Topocentric apparent ecliptic longitude of date, degrees. */
  eclipticLongitude: number;
  /** Apparent (refracted) elevation of the center, degrees; refraction is dropped below the horizon. */
  elevation: number;
  /** Topocentric angular radius, degrees: half the disc the observer sees. */
  semidiameter: number;
  /** True (airless, unrefracted) elevation of the center, degrees. */
  trueElevation: number;
}

/**
 * Illuminated percentage, apparent magnitude (smaller is brighter), phase angle (degrees).
 */
export type IlluminationEphemeris = Record<
  string,
  { illumination: number; magnitude: number; phaseAngle: number }
>;

/**
 * Bodies with visible phases: the Sun, the Moon, and the inner planets.
 */
export type IlluminationEphemerisBody = Extract<
  Body,
  "mars" | "mercury" | "moon" | "sun" | "venus"
>;

/**
 * Result of converting a UTC date to Julian Day numbers.
 */
export interface JulianDays {
  readonly julianDayEphemerisTime: number;
  readonly julianDayUniversalTime: number;
}

/** Ecliptic latitude in degrees: -90° (south) to +90° (north). */
export type Latitude = number;

/** Ecliptic longitude in degrees, 0° to 360° from vernal equinox. */
export type Longitude = number;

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

/** Swiss Ephemeris call being computed, named in errors. */
export interface SwissEphemerisSubject {
  /** The body or node the call was for. */
  body: string;
  /** The Swiss Ephemeris function that was called. */
  tool: string;
}
