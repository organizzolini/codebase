// 🏷️ Types

import type { DetectedCalendarEvent } from "../../../calendar-events/calendar-events.types";
import type {
  Body,
  CoordinateEphemeris,
} from "../../../ephemeris/ephemeris.types";
import type {
  aspectPhases,
  aspects,
  declinationAspects,
} from "./aspects.constants";
import type {
  symbolByMajorAspect,
  symbolByMinorAspect,
  symbolByQuadrupleAspect,
  symbolByQuintupleAspect,
  symbolBySextupleAspect,
  symbolBySpecialtyAspect,
  symbolByTripleAspect,
} from "./symbol-aspects.constants";
import type { Moment } from "moment-timezone";

/**
 * Union of all two-body aspect types (major, minor, and specialty).
 */
export type Aspect = (typeof aspects)[number];

/**
 * Represents an active aspect between two celestial bodies at a specific moment.
 */
export interface AspectBodies {
  aspect: Aspect;
  bodies: [Body, Body];
}

/** Where a search found a pair's orb to begin or end. */
export interface AspectEdge {
  /** Whether the ephemeris range ended before the orb did. */
  isClipped: boolean;
  /** The last minute in orb, or the range's first or last minute when clipped. */
  minute: Moment;
}

/** One simple aspect between a body pair, with the boundaries seen. */
export interface AspectGroup {
  aspect: Aspect;
  bodies: [Body, Body];
  boundaries: { boundary: Boundary; minute: Moment }[];
}

/** Two bodies approaching, exact at, or departing from an aspect. */
export type AspectPhase = (typeof aspectPhases)[number];

/**
 * One body's ecliptic longitude at the previous, current and next minute.
 */
export interface BodyLongitudesWindow {
  current: number;
  next: number;
  previous: number;
}

/** Whether a boundary begins or ends a simple aspect. */
export type Boundary = "dissolving" | "forming";

/** A body's longitudes window and the three minutes it was read at. */
export interface CachedLongitudesWindow {
  minute: number;
  nextMinute: number;
  previousMinute: number;
  window: BodyLongitudesWindow;
}

/**
 * Detects multi-body aspect patterns from already-detected simple aspect edges.
 */
export interface CompositeAspectDetector {
  detect(arguments_: CompositeAspectDetectorArguments): DetectedCalendarEvent[];
}

/**
 * Two-snapshot input used to derive forming/dissolving compound-aspect events.
 */
export interface CompositeAspectDetectorArguments {
  currentAspectBodies: AspectBodies[];
  minute: Moment;
  previousAspectBodies: AspectBodies[];
}

/** A parallel or contraparallel of declination. */
export type DeclinationAspect = (typeof declinationAspects)[number];

/**
 * Ecliptic longitudes of two bodies at the previous, current, and next minute.
 */
export interface LongitudesWindow {
  currentLongitudeBody1: number;
  currentLongitudeBody2: number;
  nextLongitudeBody1: number;
  nextLongitudeBody2: number;
  previousLongitudeBody1: number;
  previousLongitudeBody2: number;
}

/** Major aspects: conjunction (0°), sextile, square, trine, opposition (180°). */
export type MajorAspect = keyof typeof symbolByMajorAspect;

/** Minor aspects: semi-sextile (30°), semi-square (45°), sesquiquadrate (135°), quincunx (150°). */
export type MinorAspect = keyof typeof symbolByMinorAspect;

/**
 * Converts instantaneous aspect events into duration spans by pairing boundaries.
 */
export interface ProgressiveAspectDetector {
  detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[];
}

/** Four-body patterns, from the boomerang to the mystic rectangle. */
export type QuadrupleAspect = keyof typeof symbolByQuadrupleAspect;

/** Five-body patterns, rare and usually involving asteroids or nodes. */
export type QuintupleAspect = keyof typeof symbolByQuintupleAspect;

/**
 * Six-body patterns: grand sextile (six bodies 60° apart) and star of David.
 */
export type SextupleAspect = keyof typeof symbolBySextupleAspect;

/**
 * Detects pairwise (2-body) aspect events directly from ephemeris snapshots.
 */
export interface SimpleAspectDetector {
  detect(arguments_: SimpleAspectDetectorArguments): DetectedCalendarEvent[];
  /** Lists this family's aspects already in orb at the minute, to seed a sweep. */
  detectActive(arguments_: SimpleAspectDetectorArguments): AspectBodies[];
}

/**
 * Minute-indexed longitudes for all bodies plus the minute being evaluated.
 */
export interface SimpleAspectDetectorArguments {
  /** The bodies to pair; every aspect body when left out. */
  bodies?: readonly Body[];
  coordinateEphemerisByBody: Partial<Record<Body, CoordinateEphemeris>>;
  minute: Moment;
}

/**
 * Harmonic aspects: quintile (72°), biquintile (144°), septile (51.43°), novile (40°).
 */
export type SpecialtyAspect = keyof typeof symbolBySpecialtyAspect;

/**
 * Unicode symbol representing a specialty aspect.
 */
export type SpecialtyAspectSymbol =
  (typeof symbolBySpecialtyAspect)[SpecialtyAspect];

/**
 * Three-body patterns: grand trine, hammer, t-square, and yod.
 */
export type TripleAspect = keyof typeof symbolByTripleAspect;

/**
 * Typed aspect and body labels extracted from an event.
 */
export interface TypedAspectParts<
  TAspect extends string,
  TBody extends string,
> {
  aspect: TAspect;
  aspectCapitalized: string;
  body1: TBody;
  body1Capitalized: string;
  body2: TBody;
  body2Capitalized: string;
}
