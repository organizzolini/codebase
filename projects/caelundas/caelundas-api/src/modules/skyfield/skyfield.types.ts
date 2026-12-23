import type { SkyfieldSkyEntity } from "./modules/skyfield-sky/skyfield-sky.entities";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/**
 * How the constellation borders are stroked.
 */
export interface BoundaryStyle {
  /** Hexadecimal color. Defaults to #ffffff. */
  boundaryColor: string;
  /** From 0 to 1. Defaults to 0.24. */
  boundaryOpacity: number;
  /** In on-screen pixels. Defaults to 0.8. */
  boundaryWidth: number;
}

/** A catalog border with the ids that place it. */
export interface CatalogBoundaryLine extends ConstellationBoundaryLine {
  firstConstellationId: string;
  secondConstellationId: string;
  sequence: number;
}

/**
 * One stretch of the color ramp, in B−V color index and RGB.
 */
export interface ColorSegment {
  from: number;
  fromColor: readonly [number, number, number];
  to: number;
  toColor: readonly [number, number, number];
}

/**
 * A border between two constellations, as vertices along right ascension and declination.
 */
export interface ConstellationBoundaryLine {
  /** The constellation on one side. */
  first: { name: string; zodiac: boolean };
  points: readonly SkyPoint[];
  /** The constellation on the other side. */
  second: { name: string; zodiac: boolean };
}

/** One segment of a constellation's figure, between two stars. */
export interface ConstellationSegment {
  /** The IAU three-letter designation, such as `UMa`. */
  designation?: string;
  from: SkyPoint;
  /** The constellation's Latin name, such as `Ursa Major`. */
  name: string;
  to: SkyPoint;
  /** Whether the constellation is one of the twelve of the zodiac. */
  zodiac: boolean;
}

/**
 * How the ecliptic is stroked.
 */
export interface EclipticStyle {
  /** Hexadecimal color. Defaults to #ffffff. */
  eclipticColor: string;
  /** From 0 to 1. Defaults to 0.12. */
  eclipticOpacity: number;
  /** In on-screen pixels. Defaults to 1. */
  eclipticWidth: number;
}

/** A field of view, clamped to keep the pole visible. */
export interface FieldOfView {
  clamped: boolean;
  degrees: number;
  limitDegrees: number;
}

/**
 * How the constellation figures are stroked.
 */
export interface LineStyle {
  /** Hexadecimal color. Defaults to #ffffff. */
  lineColor: string;
  /** From 0 to 1. Defaults to 0.24. */
  lineOpacity: number;
  /** In on-screen pixels. Defaults to 0.8. */
  lineWidth: number;
}

/**
 * How fast the sky turns on screen.
 */
export interface Motion {
  periodSeconds: number;
  realTimeMultiple: number;
}

/** Parsed query input with defaults applied, plus longitude. */
export type ParsedSkyfieldInput = Omit<
  ResolvedSkyfieldOptions,
  | "aspects"
  | "bodies"
  | "constellationBoundaries"
  | "constellationSegments"
  | "localSiderealDegrees"
  | "signSubdivisions"
  | "stars"
  | "wheel"
> & {
  aspects: readonly string[];
  bodies: readonly string[];
  constellations: readonly string[];
  longitudeDegrees: number;
  time: Date;
  wheel: readonly string[];
};

/** A point projected about the pole, in the rotating frame. */
export interface ProjectedPoint {
  /** Distance from the pole, which says whether the window can show it. */
  radius: number;
  x: number;
  y: number;
}

/**
 * One star as SVG markup, with the color bucket it belongs to.
 */
export interface RenderedStar {
  circle: string;
  colorBucket: number;
  glow: string | undefined;
}

/**
 * The options with every default applied.
 */
export type ResolvedSkyfieldOptions = Readonly<Required<SkyfieldOptions>>;

/**
 * The stars that cross the window, and how many the catalog offered.
 */
export interface SelectedStars {
  inCatalog: number;
  rendered: readonly RenderedStar[];
}

/**
 * A finished backdrop: a standalone animated SVG and what it measured.
 */
export interface Skyfield {
  bodies: SkyfieldBodyPlacement[];
  constellations: SkyfieldConstellationSummary[];
  measurements: SkyfieldMeasurements;
  namedStars: SkyfieldConstellationStar[];
  sky: GraphQLData<SkyfieldSkyEntity>;
  svg: string;
}

/** Static metadata for a planetary aspect drawn on the skyfield. */
export interface SkyfieldAspectDefinition {
  angleDegrees: number;
  color: string;
  glyph: string;
  group: "major" | "minor" | "specialty";
  name: string;
  orbDegrees: number;
  slug: string;
}

/** Category of a rendered skyfield aspect line. */
export type SkyfieldAspectGroup = "compound" | "major" | "minor" | "specialty";

/** One active planetary aspect connecting two plotted bodies. */
export interface SkyfieldAspectPlacement {
  actualAngleDegrees: number;
  bodyA: SkyfieldBodyPlacement;
  bodyB: SkyfieldBodyPlacement;
  color: string;
  compoundSlug?: string;
  eventId?: string;
  exactAngleDegrees: number;
  glyph: string;
  group: SkyfieldAspectGroup;
  name: string;
  orbDegrees: number;
  slug: string;
}

/** Static metadata for a celestial body plotted on the skyfield. */
export interface SkyfieldBodyDefinition {
  color: string;
  glyph: string;
  name: string;
  radius: number;
  slug: string;
}

/** Computed position of a celestial body at the skyfield's time. */
export interface SkyfieldBodyPlacement {
  color: string;
  declinationDegrees: number;
  eclipticLongitudeDegrees: number;
  glyph: string;
  name: string;
  radius: number;
  rightAscensionHours: number;
  signDegrees: number;
  signName: string;
  slug: string;
}

/** Skyfield stars, brightest first, constellation segments, borders, and summaries. */
export interface SkyfieldCatalog {
  boundaries: readonly CatalogBoundaryLine[];
  constellations: SkyfieldConstellationSummary[];
  namedStars: SkyfieldConstellationStar[];
  segments: readonly ConstellationSegment[];
  stars: readonly StarRow[];
}

/** One catalog star, as the explorer reads it. */
export interface SkyfieldConstellationStar {
  colorIndex: number;
  declinationDegrees: number;
  hipparcosNumber: number;
  magnitude: number;
  name: null | string;
  rightAscensionHours: number;
}

/** Summary data for one constellation, used by hover cards in the explorer. */
export interface SkyfieldConstellationSummary {
  brightestMagnitude: number | undefined;
  designation: string;
  edgeCount: number;
  faintestMagnitude: number | undefined;
  isZodiac: boolean;
  name: string;
  starCount: number;
  stars: SkyfieldConstellationStar[];
}

/**
 * What a build measured, for display and for tuning.
 */
export interface SkyfieldMeasurements {
  bottomAltitudeDegrees: number;
  fieldOfViewClamped: boolean;
  fieldOfViewLimitDegrees: number;
  /** Seconds for one full turn at the requested drift speed. */
  periodSeconds: number;
  /** Pixels from the top edge up to the pole, the rotation center. */
  poleDistanceAboveScreen: number;
  /** How many times faster than the real sky the backdrop turns. */
  realTimeMultiple: number;
  /** Figure segments with any part drawn. */
  segmentsDrawn: number;
  starsDrawn: number;
  starsInCatalog: number;
  svgLength: number;
  topAltitudeDegrees: number;
  verticalFieldOfViewDegrees: number;
}

/**
 * What the builder needs to draw one skyfield.
 */
export interface SkyfieldOptions {
  /** Active planetary aspects drawn between plotted bodies. Defaults to none. */
  aspects?: readonly SkyfieldAspectPlacement[];
  /** Hexadecimal color at the bottom of the background. Defaults to #0d1533. */
  backgroundBottomColor?: string;
  /** Hexadecimal color at the top of the background. Defaults to #04060f. */
  backgroundTopColor?: string;
  /** Celestial body placements drawn on the skyfield. Defaults to none. */
  bodies?: readonly SkyfieldBodyPlacement[];
  /** Altitude at the bottom edge of the window. Defaults to 0. */
  bottomAltitudeDegrees?: number;
  /** Draws the constellation borders. Defaults to false. */
  boundaries?: boolean;
  /** Hexadecimal color of the borders. Defaults to #ffffff. */
  boundaryColor?: string;
  /** Opacity of the borders, from 0 to 1. Defaults to 0.24. */
  boundaryOpacity?: number;
  /** Width of the borders in on-screen pixels. Defaults to 0.8. */
  boundaryWidth?: number;
  /** Constellation borders drawn beneath the figures. Defaults to none. */
  constellationBoundaries?: readonly ConstellationBoundaryLine[];
  /** Figure segments drawn beneath the stars. Defaults to none. */
  constellationSegments?: readonly ConstellationSegment[];
  /** Draws the zoomed-out tuning view instead of the backdrop. */
  debug?: boolean;
  /** Draws the ecliptic, the Sun's path, beneath the stars. Defaults to false. */
  ecliptic?: boolean;
  /** Hexadecimal color of the ecliptic. Defaults to #ffffff. */
  eclipticColor?: string;
  /** Opacity of the ecliptic, from 0 to 1. Defaults to 0.12. */
  eclipticOpacity?: number;
  /** Width of the ecliptic in on-screen pixels. Defaults to 1. */
  eclipticWidth?: number;
  /** Faintest star drawn. Defaults to 6.5. */
  faintestMagnitude?: number;
  /** Draws the full catalog sky dome around the pole for interactive pan and zoom. Defaults to false. */
  fullDome?: boolean;
  /** Pixel height of the area the SVG fills. */
  height: number;
  /** Observer latitude, north positive. The view faces north. */
  latitudeDegrees: number;
  /** Hexadecimal color of the figures. Defaults to #ffffff. */
  lineColor?: string;
  /** Opacity of the figures, from 0 to 1. Defaults to 0.24. */
  lineOpacity?: number;
  /** Draws the constellation figures. Defaults to true. */
  lines?: boolean;
  /** Width of the figures in on-screen pixels. Defaults to 0.8. */
  lineWidth?: number;
  /** Local sidereal time in degrees, from `computeLocalSiderealDegrees`. */
  localSiderealDegrees: number;
  /** On-screen drift speed at the window center. Defaults to 12. */
  pixelsPerSecond?: number;
  /** Draws the catalog stars. Defaults to true. */
  showStars?: boolean;
  /** Draws zodiac sign divisions all the way across the sky like a pie. Defaults to false. */
  signPie?: boolean;
  /** Zodiac sign slugs whose perpendicular boundaries and glyphs are drawn. */
  signs?: readonly string[];
  /** Optional decan and half-sign subdivision ticks along the ecliptic. */
  signSubdivisions?: SkyfieldSignSubdivisions;
  /** Catalog rows, brightest first. */
  stars: readonly StarRow[];
  /** Multiplier on dot size. Defaults to 1. */
  starScale?: number;
  /**
   * Draws the sky at its starting angle, with no animation, for a reader who
   * asks for reduced motion. Defaults to false.
   */
  still?: boolean;
  /** Degrees of altitude shown, top to bottom. Defaults to 20. */
  verticalFieldOfViewDegrees?: number;
  /** Wheel of the Year ecliptic pie divisions and solar apsides. */
  wheel?: SkyfieldWheelSelection;
  /** Pixel width of the area the SVG fills. */
  width: number;
}

/** The ecliptic across the active season. */
export interface SkyfieldSeasonArc {
  division: WheelDivisionDefinition;
  points: SkyPoint[];
}

/** One season's name and where it sits. */
export interface SkyfieldSeasonLabel {
  division: WheelDivisionDefinition;
  isActive: boolean;
  name: string;
  point: SkyPoint;
}

/** One boundary across the ecliptic between two signs. */
export interface SkyfieldSignBoundary {
  points: SkyPoint[];
  /** Slug of the sign starting here. */
  sign: string;
}

/** Where one sign's glyph sits beside a boundary. */
export interface SkyfieldSignLabel {
  edge: "end" | "start";
  glyph: string;
  point: SkyPoint;
  sign: string;
}

/** Optional decan and half-sign subdivision ticks along the ecliptic. */
export interface SkyfieldSignSubdivisions {
  decans: boolean;
  halves: boolean;
}

/** Everything a skyfield's equatorial sky data is built from. */
export interface SkyfieldSkyRequest {
  aspects: readonly SkyfieldAspectPlacement[];
  constellations: readonly string[];
  ecliptic: boolean;
  faintestMagnitude: number;
  localSiderealDegrees: number;
  periodSeconds: number;
  showStars: boolean;
  signPie: boolean;
  signs: readonly string[];
  signSubdivisions: SkyfieldSignSubdivisions;
  wheel: SkyfieldWheelSelection;
}

/** One solar apsis marker. */
export interface SkyfieldSolarApsis {
  color: string;
  name: string;
  point: SkyPoint;
  slug: string;
}

/** One wheel division's spoke and label point. */
export interface SkyfieldWheelDivisionCurve {
  division: WheelDivisionDefinition;
  labelPoint: SkyPoint;
  points: SkyPoint[];
}

/** Active Wheel of the Year ecliptic divisions and solar apsis state. */
export interface SkyfieldWheelSelection {
  activeInterval?: string | undefined;
  activeSeason?: string | undefined;
  eighths: boolean;
  helios: boolean;
  hexadecans: boolean;
  intervals?: boolean;
  quarters: boolean;
}

/** Where the pole sits, and each star ring's radius. */
export interface SkyGeometry {
  fieldOfView: FieldOfView;
  innerRadius: number;
  outerRadius: number;
  poleX: number;
  poleY: number;
  scale: number;
}

/** A sky point: right ascension hours, then declination degrees. */
export type SkyPoint = readonly [
  rightAscensionHours: number,
  declinationDegrees: number,
];

/** A sky direction as a vector from Earth's center. */
export type SkyVector = readonly [x: number, y: number, z: number];

/** One star: right ascension, declination, magnitude, color, optional Hipparcos number and name. */
export type StarRow = readonly [
  rightAscensionHours: number,
  declinationDegrees: number,
  magnitude: number,
  colorIndex: number,
  hipparcosNumber?: number,
  name?: null | string,
];

/** The SVG frame: view box, fit, ground and overlay. */
export interface Viewport {
  aspectRatio: string;
  ground: string;
  overlay: string;
  viewBox: string;
}

/** Static definition for one Wheel of the Year division boundary. */
export interface WheelDivisionDefinition {
  color: string;
  glyph: string;
  kind: "eighth" | "quarter";
  longitudeDegrees: number;
  name: string;
  seasonName?: string;
  slug: string;
}

/** Static metadata for one tropical zodiac sign along the ecliptic. */
export interface ZodiacSignDefinition {
  glyph: string;
  midpointLongitude: number;
  name: string;
  slug: string;
  startLongitude: number;
}
