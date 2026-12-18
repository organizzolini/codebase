// 🔐 Private Constants

import type {
  ColorSegment,
  SkyfieldAspectDefinition,
  SkyfieldBodyDefinition,
  ZodiacSignDefinition,
} from "./skyfield.types";

// 🌍 Astronomy

// 🔭 Defaults

// 📏 Input

// 📐 Geometry

// ✨ Stars

// 🎨 Color

// ☀️ Ecliptic

// 🖼 Markup

// 🔑 Public Constants

/**
 * Earth's sidereal rotation rate, in radians per second.
 */
export const EARTH_ROTATION_RADIANS_PER_SECOND = 7.2921159e-5;

/**
 * Seconds in one sidereal day.
 */
export const SIDEREAL_DAY_SECONDS = 86_164.0905;

export const DEGREES_PER_HOUR = 15;

export const RADIANS_PER_DEGREE = Math.PI / 180;

export const MILLISECONDS_PER_DAY = 86_400_000;

/** Julian days of the Unix and J2000 epochs. */
export const UNIX_EPOCH_JULIAN_DAY = 2_440_587.5;

export const J2000_JULIAN_DAY = 2_451_545;

export const DEFAULT_OPTIONS = {
  backgroundBottomColor: "#0d1533",
  backgroundTopColor: "#04060f",
  bottomAltitudeDegrees: 0,
  debug: false,
  ecliptic: true,
  eclipticColor: "#ffffff",
  eclipticOpacity: 0.12,
  eclipticWidth: 1,
  faintestMagnitude: 6.5,
  fullDome: false,
  lineColor: "#ffffff",
  lineOpacity: 0.24,
  lineWidth: 0.8,
  pixelsPerSecond: 3,
  showStars: true,
  signPie: false,
  starScale: 1,
  still: false,
  verticalFieldOfViewDegrees: 90,
} as const;

/** Most pixels a query may ask the sky to span. */
export const MAXIMUM_SIZE_PIXELS = 8192;

/** Pixel sizes to build for; nearby sizes share one sky. */
export const SIZE_BUCKET_PIXELS = 64;

/** Built skies cached before evicting the least recently used. */
export const SKYFIELD_CACHE_SIZE = 64;

/** Milliseconds a time snaps down to; a quarter degree of turn. */
export const MILLISECONDS_PER_MINUTE = 60_000;

/** Extra pixels beyond the star ring, so edge dots survive. */
export const RING_MARGIN = 24;

/**
 * The pole stays at least this many degrees beyond the top edge.
 */
export const POLE_MARGIN_DEGREES = 1;

export const MINIMUM_FIELD_OF_VIEW_DEGREES = 2;

/** Polar distance from the north pole to the catalog's -45° declination limit. */
export const FULL_DOME_OUTER_POLAR_DEGREES = 135;

/** Half-length in ecliptic latitude degrees of perpendicular zodiac sign boundary ticks. */
export const SIGN_BOUNDARY_HALF_LATITUDE_DEGREES = 12;

/** Ecliptic latitude degrees where zodiac sign glyphs sit beside the ecliptic. */
export const SIGN_GLYPH_LATITUDE_DEGREES = -10;

/** Steps along each perpendicular zodiac boundary tick. */
export const SIGN_BOUNDARY_STEPS = 6;

/** Steps along each full-sky zodiac pie division meridian. */
export const SIGN_PIE_STEPS = 32;

/** Font stack for upright astronomical symbols on the skyfield SVG. */
export const SKYFIELD_SYMBOL_FONT =
  "'Apple Symbols','Symbol',system-ui,sans-serif";

/** Major, minor, and specialty planetary aspects with canonical angles and orbs. */
export const SKYFIELD_ASPECTS: readonly SkyfieldAspectDefinition[] = [
  {
    angleDegrees: 0,
    color: "#fbbf24",
    glyph: "☌\uFE0E",
    group: "major",
    name: "Conjunction",
    orbDegrees: 8,
    slug: "conjunct",
  },
  {
    angleDegrees: 60,
    color: "#38bdf8",
    glyph: "⚹\uFE0E",
    group: "major",
    name: "Sextile",
    orbDegrees: 4,
    slug: "sextile",
  },
  {
    angleDegrees: 90,
    color: "#f87171",
    glyph: "□\uFE0E",
    group: "major",
    name: "Square",
    orbDegrees: 6,
    slug: "square",
  },
  {
    angleDegrees: 120,
    color: "#60a5fa",
    glyph: "△\uFE0E",
    group: "major",
    name: "Trine",
    orbDegrees: 6,
    slug: "trine",
  },
  {
    angleDegrees: 180,
    color: "#fb7185",
    glyph: "☍\uFE0E",
    group: "major",
    name: "Opposition",
    orbDegrees: 8,
    slug: "opposite",
  },
  {
    angleDegrees: 30,
    color: "#2dd4bf",
    glyph: "⚺\uFE0E",
    group: "minor",
    name: "Semisextile",
    orbDegrees: 2,
    slug: "semisextile",
  },
  {
    angleDegrees: 45,
    color: "#fb923c",
    glyph: "∠\uFE0E",
    group: "minor",
    name: "Semisquare",
    orbDegrees: 2,
    slug: "semisquare",
  },
  {
    angleDegrees: 135,
    color: "#f472b6",
    glyph: "⚼\uFE0E",
    group: "minor",
    name: "Sesquiquadrate",
    orbDegrees: 2,
    slug: "sesquiquadrate",
  },
  {
    angleDegrees: 150,
    color: "#a78bfa",
    glyph: "⚻\uFE0E",
    group: "minor",
    name: "Quincunx",
    orbDegrees: 3,
    slug: "quincunx",
  },
  {
    angleDegrees: 360 / 11,
    color: "#94a3b8",
    glyph: "U",
    group: "specialty",
    name: "Undecile",
    orbDegrees: 1,
    slug: "undecile",
  },
  {
    angleDegrees: 36,
    color: "#5eead4",
    glyph: "⊥\uFE0E",
    group: "specialty",
    name: "Decile",
    orbDegrees: 1,
    slug: "decile",
  },
  {
    angleDegrees: 40,
    color: "#86efac",
    glyph: "N",
    group: "specialty",
    name: "Novile",
    orbDegrees: 1,
    slug: "novile",
  },
  {
    angleDegrees: 360 / 7,
    color: "#d8b4fe",
    glyph: "S",
    group: "specialty",
    name: "Septile",
    orbDegrees: 1,
    slug: "septile",
  },
  {
    angleDegrees: 72,
    color: "#f0abfc",
    glyph: "⬠\uFE0E",
    group: "specialty",
    name: "Quintile",
    orbDegrees: 2,
    slug: "quintile",
  },
  {
    angleDegrees: 108,
    color: "#67e8f9",
    glyph: "∓\uFE0E",
    group: "specialty",
    name: "Tredecile",
    orbDegrees: 1,
    slug: "tredecile",
  },
  {
    angleDegrees: 144,
    color: "#e879f9",
    glyph: "±\uFE0E",
    group: "specialty",
    name: "Biquintile",
    orbDegrees: 2,
    slug: "biquintile",
  },
];

/** Compound aspect pattern slugs recognized on the skyfield. */
export const SKYFIELD_COMPOUND_SLUGS = new Set([
  "3_body",
  "4_body",
  "5_body",
  "6_body",
  "7_body",
  "compound",
  "grand_cross",
  "grand_trine",
  "hexagram",
  "kite",
  "pentagram",
  "quadruple",
  "quintuple",
  "sextuple",
  "stellium",
  "t_square",
  "triple",
  "yod",
]);

/** Celestial bodies rendered on the skyfield in classical and outer order. */
export const SKYFIELD_BODIES: readonly SkyfieldBodyDefinition[] = [
  { color: "#ffd166", glyph: "☉\uFE0E", name: "Sun", radius: 7, slug: "sun" },
  { color: "#e2e8f0", glyph: "☽\uFE0E", name: "Moon", radius: 6, slug: "moon" },
  {
    color: "#cbd5e1",
    glyph: "☿\uFE0E",
    name: "Mercury",
    radius: 4,
    slug: "mercury",
  },
  {
    color: "#fde68a",
    glyph: "♀\uFE0E",
    name: "Venus",
    radius: 5,
    slug: "venus",
  },
  {
    color: "#f87171",
    glyph: "♂\uFE0E",
    name: "Mars",
    radius: 4.5,
    slug: "mars",
  },
  {
    color: "#fdba74",
    glyph: "♃\uFE0E",
    name: "Jupiter",
    radius: 5.5,
    slug: "jupiter",
  },
  {
    color: "#fcd34d",
    glyph: "♄\uFE0E",
    name: "Saturn",
    radius: 5,
    slug: "saturn",
  },
  {
    color: "#67e8f9",
    glyph: "♅\uFE0E",
    name: "Uranus",
    radius: 4.5,
    slug: "uranus",
  },
  {
    color: "#60a5fa",
    glyph: "♆\uFE0E",
    name: "Neptune",
    radius: 4.5,
    slug: "neptune",
  },
  {
    color: "#c4b5fd",
    glyph: "♇\uFE0E",
    name: "Pluto",
    radius: 3.8,
    slug: "pluto",
  },
];

/** Twelve tropical zodiac signs spaced every 30 degrees along the ecliptic. */
export const ZODIAC_SIGNS: readonly ZodiacSignDefinition[] = [
  {
    glyph: "♈\uFE0E",
    midpointLongitude: 15,
    name: "Aries",
    slug: "aries",
    startLongitude: 0,
  },
  {
    glyph: "♉\uFE0E",
    midpointLongitude: 45,
    name: "Taurus",
    slug: "taurus",
    startLongitude: 30,
  },
  {
    glyph: "♊\uFE0E",
    midpointLongitude: 75,
    name: "Gemini",
    slug: "gemini",
    startLongitude: 60,
  },
  {
    glyph: "♋\uFE0E",
    midpointLongitude: 105,
    name: "Cancer",
    slug: "cancer",
    startLongitude: 90,
  },
  {
    glyph: "♌\uFE0E",
    midpointLongitude: 135,
    name: "Leo",
    slug: "leo",
    startLongitude: 120,
  },
  {
    glyph: "♍\uFE0E",
    midpointLongitude: 165,
    name: "Virgo",
    slug: "virgo",
    startLongitude: 150,
  },
  {
    glyph: "♎\uFE0E",
    midpointLongitude: 195,
    name: "Libra",
    slug: "libra",
    startLongitude: 180,
  },
  {
    glyph: "♏\uFE0E",
    midpointLongitude: 225,
    name: "Scorpio",
    slug: "scorpio",
    startLongitude: 210,
  },
  {
    glyph: "♐\uFE0E",
    midpointLongitude: 255,
    name: "Sagittarius",
    slug: "sagittarius",
    startLongitude: 240,
  },
  {
    glyph: "♑\uFE0E",
    midpointLongitude: 285,
    name: "Capricorn",
    slug: "capricorn",
    startLongitude: 270,
  },
  {
    glyph: "♒\uFE0E",
    midpointLongitude: 315,
    name: "Aquarius",
    slug: "aquarius",
    startLongitude: 300,
  },
  {
    glyph: "♓\uFE0E",
    midpointLongitude: 345,
    name: "Pisces",
    slug: "pisces",
    startLongitude: 330,
  },
];

export const STAR_RADIUS_BASE = 2.9;

export const STAR_RADIUS_PER_MAGNITUDE = 0.34;

export const STAR_RADIUS_FLOOR = 0.55;

/**
 * Stars brighter than this get a soft glow behind them.
 */
export const GLOW_MAGNITUDE_LIMIT = 2.8;

export const GLOW_RADIUS_FACTOR = 4.2;

/**
 * Dots are drawn this much larger in the zoomed-out tuning view.
 */
export const DEBUG_STAR_FACTOR = 2.4;

export const DEBUG_MARGIN = 30;

// Three or six hexadecimal digits, with or without the leading `#`, which a
// link can only carry as `%23`.
export const COLOR_DIGITS_PATTERN = /^#?(?:[\da-f]{3}|[\da-f]{6})$/iu;

export const COLOR_BUCKETS_PER_UNIT = 10;

export const COLOR_BUCKET_LOWEST = -4;

export const COLOR_BUCKET_HIGHEST = 20;

/** Orange end of the color ramp; the fallback for unplaced indexes. */
export const LAST_COLOR_SEGMENT: ColorSegment = {
  from: 1.5,
  fromColor: [255, 184, 119],
  to: 2,
  toColor: [255, 154, 85],
};

/** B−V color index to display color, a blackbody ramp. */
export const COLOR_SEGMENTS: readonly ColorSegment[] = [
  { from: -0.4, fromColor: [155, 176, 255], to: 0, toColor: [202, 215, 255] },
  { from: 0, fromColor: [202, 215, 255], to: 0.4, toColor: [248, 247, 255] },
  { from: 0.4, fromColor: [248, 247, 255], to: 0.7, toColor: [255, 244, 234] },
  { from: 0.7, fromColor: [255, 244, 234], to: 1, toColor: [255, 217, 176] },
  { from: 1, fromColor: [255, 217, 176], to: 1.5, toColor: [255, 184, 119] },
  LAST_COLOR_SEGMENT,
];

export const COLOR_INDEX_LOWEST = -0.4;

export const COLOR_INDEX_HIGHEST = 2;

/** Steps per figure segment, enough to bend smoothly. */
export const CONSTELLATION_SEGMENT_STEPS = 8;

/** Unfilled, round-ended figure lines, constant width when zoomed out. */
export const CONSTELLATION_LINE_ATTRIBUTES =
  'fill="none" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"';

/** Earth's axial tilt at J2000: the ecliptic against the equator. */
export const OBLIQUITY_DEGREES = 23.44;

/** Ecliptic longitude degrees between drawn points, fine enough to curve smoothly. */
export const ECLIPTIC_STEP_DEGREES = 5;

/** Dashed, so the ecliptic reads as a path, not a figure. */
export const ECLIPTIC_ATTRIBUTES =
  'fill="none" stroke-dasharray="6 4" stroke-linecap="round" vector-effect="non-scaling-stroke"';

export const STAR_GLOW_DEFINITION =
  '<radialGradient id="star-glow">' +
  '<stop offset="0" stop-color="#cfd9ff" stop-opacity=".42"/>' +
  '<stop offset="1" stop-color="#cfd9ff" stop-opacity="0"/>' +
  "</radialGradient>";

export const DEBUG_LINE_ATTRIBUTES =
  'fill="none" stroke="#ffb877" vector-effect="non-scaling-stroke"';

export const DEBUG_LABEL_ATTRIBUTES =
  'fill="#ffb877" font-family="IBM Plex Mono, ui-monospace, monospace" font-size="64"';
