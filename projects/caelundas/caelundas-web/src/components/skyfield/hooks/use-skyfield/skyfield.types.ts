import type { SKYFIELD_POLES } from "./skyfield.constants";
import type { QueryFilterRule } from "@codebase/presentation";

// 🏷️ Types

/**
 * A constellation the sky draws a figure for.
 */
export interface ConstellationListing {
  /** The Latin name, such as `Ursa Major`. */
  name: string;
  region: ConstellationRegion;
  zodiac: boolean;
}

/** Astronomical sky region grouping for the 88 IAU constellations. */
export type ConstellationRegion =
  | "equatorial"
  | "northern"
  | "south-polar"
  | "southern"
  | "zodiac";

/** One aspect chord derived from an active `calendarEvents` record. */
export interface SkyfieldAlmanacAspect {
  bodyASlug: string;
  bodyBSlug: string;
  /** Every body of the event. */
  bodySlugs: readonly string[];
  color: string;
  compoundSlug?: string | undefined;
  eventId: string;
  glyph: string;
  group: "compound" | "major" | "minor" | "specialty";
  name: string;
  slug: string;
}

/** One Sun–Moon eclipse chord derived from an active `calendarEvents` record. */
export interface SkyfieldAlmanacEclipse {
  color: string;
  eventId: string;
  glyph: string;
  kind: "lunar" | "solar";
  name: string;
}

/** What narrows or widens an almanac scan. */
export interface SkyfieldAlmanacScanOptions {
  filter?: readonly QueryFilterRule[] | undefined;
  /** Bodies kept plotted past their events, unless filtered out. */
  focusBodySlugs?: readonly string[] | undefined;
}

/** Mutable accumulator while scanning loaded `calendarEvents` for Skyfield layers. */
export interface SkyfieldAlmanacScanState {
  aspects: Map<string, SkyfieldAlmanacAspect>;
  bodyEvents: Map<string, SkyfieldBodyEventDetail[]>;
  bodySlugs: Set<string>;
  eclipses: SkyfieldAlmanacEclipse[];
  excludedBodySlugs: Set<string>;
  hasExplicitBodyFilter: boolean;
  hasExplicitSignFilter: boolean;
  signSlugs: Set<string>;
  wheelTokens: Set<string>;
}

/** Active celestial almanac layers derived from loaded `calendarEvents`. */
export interface SkyfieldAlmanacSnapshot {
  aspects: readonly SkyfieldAlmanacAspect[];
  bodies: readonly string[];
  bodyEvents: ReadonlyMap<string, readonly SkyfieldBodyEventDetail[]>;
  eclipses: readonly SkyfieldAlmanacEclipse[];
  signs: readonly string[];
  wheel: readonly string[];
}

/** Computed position of a celestial body returned by the skyfield query. */
export interface SkyfieldBodyDetail {
  color: string;
  declinationDegrees: number;
  eclipticLongitudeDegrees: number;
  events?: null | readonly SkyfieldBodyEventDetail[] | undefined;
  glyph: string;
  name: string;
  radius: number;
  rightAscensionHours: number;
  signDegrees: number;
  signName: string;
  slug: string;
}

/** Active database event attached to a plotted celestial body. */
export interface SkyfieldBodyEventDetail {
  eventId: string;
  kind:
    | "dignity"
    | "helios"
    | "lunar_apsis"
    | "lunar_phase"
    | "motion"
    | "synodic";
  name: string;
  slug: string;
}

/** Static listing for a celestial body offered in the Skyfield toolbar. */
export interface SkyfieldBodyListing {
  glyph: string;
  name: string;
  slug: string;
}

/** The dignity a body glows with, and its synodic stage's outline. */
export interface SkyfieldBodyOutline {
  dignity?: (SkyfieldDignityStyle & { slug: string }) | undefined;
  hasMotion?: boolean | undefined;
  stage?: SkyfieldSynodicStyle | undefined;
}

/** A place on the plane targets are framed on. */
export interface SkyfieldBodyPoint {
  x: number;
  y: number;
}

/** A preview lets go, zooms, or follows the target again. */
export type SkyfieldCameraGesture = "follow" | "release" | "zoom";

/** Live altitude, longitude, and zoom pose for the Skyfield camera preview. */
export interface SkyfieldCameraPose {
  altitudeDegrees: number;
  longitudeDegrees: number;
  zoom: number;
}

/** Constellation metadata returned by the skyfield query for hover cards. */
export interface SkyfieldConstellationDetail {
  brightestMagnitude?: null | number | undefined;
  designation: string;
  edgeCount: number;
  faintestMagnitude?: null | number | undefined;
  isZodiac: boolean;
  name: string;
  starCount: number;
  stars: readonly SkyfieldConstellationStarDetail[];
}

/** One catalog star in a constellation's figure. */
export interface SkyfieldConstellationStarDetail {
  colorIndex: number;
  declinationDegrees: number;
  hipparcosNumber: number;
  magnitude: number;
  name?: null | string | undefined;
  rightAscensionHours: number;
}

/** Latest bodies and constellation metadata loaded for the Skyfield explorer. */
export interface SkyfieldDetailsSnapshot {
  bodies: readonly SkyfieldBodyDetail[];
  constellations: readonly SkyfieldConstellationDetail[];
  /** Slugs of the figures the sky draws. */
  drawnConstellations: ReadonlySet<string>;
  /** Hipparcos numbers the sky draws. */
  drawnStars: ReadonlySet<number>;
  namedStars: readonly SkyfieldNamedStar[];
}

/** How one dignity looks and reads. */
export interface SkyfieldDignityStyle {
  color: string;
  name: string;
  reason: string;
}

/** The camera pose on screen, and its altitude's map. */
export interface SkyfieldDrawnPose extends SkyfieldCameraPose {
  projection: SkyfieldProjectionName;
}

/** A point on the celestial sphere. */
export interface SkyfieldEquatorialPoint {
  declinationDegrees: number;
  rightAscensionHours: number;
}

/** A hover card line keyed to a dignity's color or stage's shape. */
export interface SkyfieldHoverCardAttribute {
  color?: string | undefined;
  points?: string | undefined;
  text: string;
}

/** Input target for building a skyfield hover card view. */
export interface SkyfieldHoverCardTarget {
  body?: SkyfieldBodyDetail | undefined;
  constellation?: SkyfieldConstellationDetail | undefined;
  star?:
    | Readonly<
        SkyfieldConstellationStarDetail & {
          constellationName?: string | undefined;
        }
      >
    | undefined;
  x?: number | undefined;
  y?: number | undefined;
}

/** Formatted display lines for a constellation, star, or body hover card. */
export interface SkyfieldHoverCardView {
  attributes: readonly SkyfieldHoverCardAttribute[];
  chips: readonly string[];
  footer?: string | undefined;
  glyph?: string | undefined;
  glyphColor?: string | undefined;
  left: number;
  lineOne: string;
  lineTwo?: string | undefined;
  stars: readonly {
    hipparcosNumber: number;
    magnitude: number;
    name?: string | undefined;
  }[];
  title: string;
  top: number;
}

/** One star with a proper name, drawn or not. */
export interface SkyfieldNamedStar extends SkyfieldEquatorialPoint {
  hipparcosNumber: number;
  name?: null | string | undefined;
}

/** One sampled Skyfield ephemeris frame for constant-speed playback interpolation. */
export interface SkyfieldPlaybackKeyframe {
  bodies: readonly SkyfieldBodyDetail[];
  timeMs: number;
}

/** Simulated time-per-second playback speeds for the Skyfield date range. */
export type SkyfieldPlaybackSpeed =
  | "1d"
  | "1h"
  | "1m"
  | "3d"
  | "6h"
  | "7d"
  | "15m";

/** Reactive playback state advancing across the selected Skyfield date range. */
export interface SkyfieldPlaybackState {
  currentTimeMs: number;
  loop: boolean;
  playing: boolean;
  rangeEndMs: number;
  rangeStartMs: number;
  speed: SkyfieldPlaybackSpeed;
}

/** The map projections drawn about a pole. */
export type SkyfieldPolarProjectionName =
  | "azimuthalEquidistant"
  | "gnomonic"
  | "lambertEqualArea"
  | "orthographic"
  | "stereographic";

/** The celestial pole a sky is drawn about. */
export type SkyfieldPole = (typeof SKYFIELD_POLES)[number];

/** A disc about a pole, an unrolled cylinder, or an ellipse. */
export type SkyfieldProjectionFamily = "cylindrical" | "ellipse" | "polar";

/** The map projections a sky is drawn in. */
export type SkyfieldProjectionName =
  | "equirectangular"
  | "hammer"
  | "mercator"
  | "mollweide"
  | SkyfieldPolarProjectionName;

/** How one synodic stage looks and reads. */
export interface SkyfieldSynodicStyle {
  name: string;
  phases: readonly string[];
  points: string;
  reason: string;
}

/** Static listing for one tropical zodiac sign along the ecliptic. */
export interface ZodiacSignListing {
  glyph: string;
  midpointLongitude: number;
  name: string;
  slug: string;
}
