import type {
  symbolByAsteroid,
  symbolByBody,
  symbolByCalculatedPoint,
  symbolByDecan,
  symbolByDeepSkyPoint,
  symbolByLunarPhase,
  symbolByOrbitalPointKind,
  symbolByPlanet,
  symbolBySign,
} from "./modules/ephemeris-constants/symbol-ephemeris.constants";
import type { Moment } from "moment-timezone";

// 🏷️ Types

/**
 * Asteroids, centaurs and trans-Neptunian objects tracked, plus Lilith, the mean apogee.
 */
export type Asteroid = keyof typeof symbolByAsteroid;

/**
 * Time-indexed topocentric horizon positions by ISO timestamp, for rise, set and culmination.
 */
export type AzimuthElevationEphemeris = Record<string, HorizonPosition>;

/**
 * Sun and Moon.
 */
export type AzimuthElevationEphemerisBody = Extract<Body, "moon" | "sun">;

/**
 * Every celestial body caelundas tracks: planets, asteroids, comets and calculated lunar points.
 */
export type Body = keyof typeof symbolByBody;

/** Calculated points beyond Lilith: lunar, Earth and planetary orbital, deep-sky. */
export type CalculatedPoint = keyof typeof symbolByCalculatedPoint;

/** Ecliptic longitude and latitude in degrees, by ISO timestamp. */
export type CoordinateEphemeris = Record<
  string,
  { latitude: number; longitude: number }
>;

/**
 * Bodies with coordinate ephemerides: planets, asteroids, comets, calculated points.
 */
export type CoordinateEphemerisBody = Body;

/** [longitude, latitude] in degrees on the celestial sphere. */
export type Coordinates = [Longitude, Latitude];

/** 10-degree subdivision of a sign, like "aries 1". */
export type Decan = keyof typeof symbolByDecan;

/** A fixed place in the deep sky, followed as it precesses. */
export type DeepSkyPoint = keyof typeof symbolByDeepSkyPoint;

/** J2000 equatorial position of a deep-sky point, in degrees. */
export interface DeepSkyPosition {
  declination: number;
  rightAscension: number;
}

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
  azimuthElevationEphemerisByBody: Partial<
    Record<Body, AzimuthElevationEphemeris>
  >;
  coordinateEphemerisByBody: Partial<Record<Body, CoordinateEphemeris>>;
  distanceEphemerisByBody: Partial<Record<Body, DistanceEphemeris>>;
  illuminationEphemerisByBody: Partial<Record<Body, IlluminationEphemeris>>;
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

/** Eight Moon phases, new (0°) through full (180°) and back. */
export type LunarPhase = keyof typeof symbolByLunarPhase;

/**
 * Arguments for minute-level coordinate and feature computations.
 */
export interface NonCalculatedPointBodyMinuteProcessingArguments {
  readonly accumulators: EphemerisAccumulators;
  readonly body: Exclude<Body, CalculatedPoint>;
  readonly date: Moment;
  readonly needsAzimuth: boolean;
  readonly needsDistance: boolean;
  readonly needsIllumination: boolean;
  readonly observerLatitude: number;
  readonly observerLongitude: number;
  readonly swissEphemerisConstant: number;
}

/** A `nod_aps_ut` answer: each point of the orbit as [longitude, latitude, ...]. */
export type OrbitalPointElements = Record<
  OrbitalPointSource["element"],
  readonly number[]
>;

/** What a planetary orbital point is: a node, an apsis or the empty focus. */
export type OrbitalPointKind = keyof typeof symbolByOrbitalPointKind;

/** An orbital point `nod_aps_ut` reports, and the call that reports it. */
export interface OrbitalPointSource {
  element: "aphelion" | "ascending" | "descending" | "perihelion";
  /** The `SE_NODBIT_*` method flags. */
  method: number;
  /** The body whose orbit `nod_aps_ut` reads, as a Swiss Ephemeris id. */
  planet: number;
}

/**
 * Classical and modern planets tracked for ephemeris calculations, including the luminaries.
 */
export type Planet = keyof typeof symbolByPlanet;

/** Zodiac sign: a 30-degree tropical segment from the vernal equinox. */
export type Sign = keyof typeof symbolBySign;

/** Swiss Ephemeris call being computed, named in errors. */
export interface SwissEphemerisSubject {
  /** The body or calculated point the call was for. */
  body: string;
  /** The Swiss Ephemeris function that was called. */
  tool: string;
}
