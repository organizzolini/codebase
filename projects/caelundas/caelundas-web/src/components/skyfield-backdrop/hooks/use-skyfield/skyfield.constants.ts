import type {
  ConstellationListing,
  SkyfieldAspectListing,
  SkyfieldBodyListing,
  SkyfieldDetailsSnapshot,
  ZodiacSignListing,
} from "./skyfield.types";

// 🔐 Private Constants

// 🔑 Public Constants

// 🔭 Defaults

/** The backdrop's defaults: a faint sky. */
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
  lineColor: "#ffffff",
  lineOpacity: 0.24,
  lineWidth: 0.8,
  pixelsPerSecond: 3,
  skyOpacity: 0.25,
  starScale: 1,
  still: false,
  verticalFieldOfViewDegrees: 90,
} as const;

/**
 * The default observer: the north pole, New York longitude.
 */
export const DEFAULT_OBSERVER = {
  latitudeDegrees: 90,
  longitudeDegrees: -74,
} as const;

// ⏱ Page

/**
 * Quiet time before the sky refits to a resized window.
 */
export const RESIZE_DEBOUNCE_MILLISECONDS = 250;

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

// 📐 Geometry

/**
 * The pole stays at least this many degrees beyond the top edge.
 */
export const POLE_MARGIN_DEGREES = 1;

/**
 * Lowest `skyfield.altBottom`, below the horizon for a pole view.
 */
export const MINIMUM_BOTTOM_ALTITUDE_DEGREES = -45;

// 🎨 Color

// Three or six hexadecimal digits, with or without the leading `#`, which a
// link can only carry as `%23`.
export const COLOR_DIGITS_PATTERN = /^#?(?:[\da-f]{3}|[\da-f]{6})$/iu;

// ✳️ Constellations

/**
 * Words `skyfield.constellations` takes besides names: all, none, zodiac.
 */
export const CONSTELLATION_WORDS = ["all", "none", "zodiac"] as const;

/**
 * Figures drawn when the link names none: the zodiac.
 */
export const DEFAULT_CONSTELLATIONS: readonly string[] = ["all"];

/** The opacities the sky, its surfaces and its strokes are clamped to. */
export const OPACITY_RANGE = { maximum: 1, minimum: 0 } as const;

/** The opacities `skyfield.lineOpacity` is clamped to. */
export const LINE_OPACITY_RANGE = { maximum: 1, minimum: 0 } as const;

/** The widths, in on-screen pixels, `skyfield.lineWidth` is clamped to. */
export const LINE_WIDTH_RANGE = { maximum: 10, minimum: 0 } as const;

/**
 * Constellations with figures, flagged when zodiac.
 */
export const CONSTELLATIONS: readonly ConstellationListing[] = [
  { name: "Andromeda", zodiac: false },
  { name: "Antlia", zodiac: false },
  { name: "Apus", zodiac: false },
  { name: "Aquarius", zodiac: true },
  { name: "Aquila", zodiac: false },
  { name: "Ara", zodiac: false },
  { name: "Aries", zodiac: true },
  { name: "Auriga", zodiac: false },
  { name: "Boötes", zodiac: false },
  { name: "Caelum", zodiac: false },
  { name: "Camelopardalis", zodiac: false },
  { name: "Cancer", zodiac: true },
  { name: "Canes Venatici", zodiac: false },
  { name: "Canis Major", zodiac: false },
  { name: "Canis Minor", zodiac: false },
  { name: "Capricornus", zodiac: true },
  { name: "Carina", zodiac: false },
  { name: "Cassiopeia", zodiac: false },
  { name: "Centaurus", zodiac: false },
  { name: "Cepheus", zodiac: false },
  { name: "Cetus", zodiac: false },
  { name: "Chamaeleon", zodiac: false },
  { name: "Circinus", zodiac: false },
  { name: "Columba", zodiac: false },
  { name: "Coma Berenices", zodiac: false },
  { name: "Corona Austrina", zodiac: false },
  { name: "Corona Borealis", zodiac: false },
  { name: "Corvus", zodiac: false },
  { name: "Crater", zodiac: false },
  { name: "Crux", zodiac: false },
  { name: "Cygnus", zodiac: false },
  { name: "Delphinus", zodiac: false },
  { name: "Dorado", zodiac: false },
  { name: "Draco", zodiac: false },
  { name: "Equuleus", zodiac: false },
  { name: "Eridanus", zodiac: false },
  { name: "Fornax", zodiac: false },
  { name: "Gemini", zodiac: true },
  { name: "Grus", zodiac: false },
  { name: "Hercules", zodiac: false },
  { name: "Horologium", zodiac: false },
  { name: "Hydra", zodiac: false },
  { name: "Hydrus", zodiac: false },
  { name: "Indus", zodiac: false },
  { name: "Lacerta", zodiac: false },
  { name: "Leo", zodiac: true },
  { name: "Leo Minor", zodiac: false },
  { name: "Lepus", zodiac: false },
  { name: "Libra", zodiac: true },
  { name: "Lupus", zodiac: false },
  { name: "Lynx", zodiac: false },
  { name: "Lyra", zodiac: false },
  { name: "Mensa", zodiac: false },
  { name: "Microscopium", zodiac: false },
  { name: "Monoceros", zodiac: false },
  { name: "Musca", zodiac: false },
  { name: "Norma", zodiac: false },
  { name: "Octans", zodiac: false },
  { name: "Ophiuchus", zodiac: false },
  { name: "Orion", zodiac: false },
  { name: "Pavo", zodiac: false },
  { name: "Pegasus", zodiac: false },
  { name: "Perseus", zodiac: false },
  { name: "Phoenix", zodiac: false },
  { name: "Pictor", zodiac: false },
  { name: "Pisces", zodiac: true },
  { name: "Piscis Austrinus", zodiac: false },
  { name: "Puppis", zodiac: false },
  { name: "Pyxis", zodiac: false },
  { name: "Reticulum", zodiac: false },
  { name: "Sagitta", zodiac: false },
  { name: "Sagittarius", zodiac: true },
  { name: "Scorpius", zodiac: true },
  { name: "Sculptor", zodiac: false },
  { name: "Scutum", zodiac: false },
  { name: "Serpens", zodiac: false },
  { name: "Sextans", zodiac: false },
  { name: "Taurus", zodiac: true },
  { name: "Telescopium", zodiac: false },
  { name: "Triangulum", zodiac: false },
  { name: "Triangulum Australe", zodiac: false },
  { name: "Tucana", zodiac: false },
  { name: "Ursa Major", zodiac: false },
  { name: "Ursa Minor", zodiac: false },
  { name: "Vela", zodiac: false },
  { name: "Virgo", zodiac: true },
  { name: "Volans", zodiac: false },
  { name: "Vulpecula", zodiac: false },
];

/** Earth's J2000 axial obliquity in degrees. */
export const OBLIQUITY_DEGREES = 23.44;

/** Planetary aspects available on the interactive Skyfield map (monochrome text glyphs). */
export const SKYFIELD_ASPECTS: readonly SkyfieldAspectListing[] = [
  {
    angleDegrees: 0,
    glyph: "☌\uFE0E",
    group: "major",
    name: "Conjunction",
    slug: "conjunct",
  },
  {
    angleDegrees: 60,
    glyph: "⚹\uFE0E",
    group: "major",
    name: "Sextile",
    slug: "sextile",
  },
  {
    angleDegrees: 90,
    glyph: "□\uFE0E",
    group: "major",
    name: "Square",
    slug: "square",
  },
  {
    angleDegrees: 120,
    glyph: "△\uFE0E",
    group: "major",
    name: "Trine",
    slug: "trine",
  },
  {
    angleDegrees: 180,
    glyph: "☍\uFE0E",
    group: "major",
    name: "Opposition",
    slug: "opposite",
  },
  {
    angleDegrees: 30,
    glyph: "⚺\uFE0E",
    group: "minor",
    name: "Semisextile",
    slug: "semisextile",
  },
  {
    angleDegrees: 45,
    glyph: "∠\uFE0E",
    group: "minor",
    name: "Semisquare",
    slug: "semisquare",
  },
  {
    angleDegrees: 135,
    glyph: "⚼\uFE0E",
    group: "minor",
    name: "Sesquiquadrate",
    slug: "sesquiquadrate",
  },
  {
    angleDegrees: 150,
    glyph: "⚻\uFE0E",
    group: "minor",
    name: "Quincunx",
    slug: "quincunx",
  },
];

/** Celestial bodies available on the interactive Skyfield map (monochrome text glyphs). */
export const SKYFIELD_BODIES: readonly SkyfieldBodyListing[] = [
  { glyph: "☉\uFE0E", name: "Sun", slug: "sun" },
  { glyph: "☽\uFE0E", name: "Moon", slug: "moon" },
  { glyph: "☿\uFE0E", name: "Mercury", slug: "mercury" },
  { glyph: "♀\uFE0E", name: "Venus", slug: "venus" },
  { glyph: "♂\uFE0E", name: "Mars", slug: "mars" },
  { glyph: "♃\uFE0E", name: "Jupiter", slug: "jupiter" },
  { glyph: "♄\uFE0E", name: "Saturn", slug: "saturn" },
  { glyph: "♅\uFE0E", name: "Uranus", slug: "uranus" },
  { glyph: "♆\uFE0E", name: "Neptune", slug: "neptune" },
  { glyph: "♇\uFE0E", name: "Pluto", slug: "pluto" },
];

/** The twelve tropical zodiac signs along the ecliptic (monochrome text glyphs). */
export const ZODIAC_SIGNS: readonly ZodiacSignListing[] = [
  { glyph: "♈\uFE0E", midpointLongitude: 15, name: "Aries", slug: "aries" },
  { glyph: "♉\uFE0E", midpointLongitude: 45, name: "Taurus", slug: "taurus" },
  { glyph: "♊\uFE0E", midpointLongitude: 75, name: "Gemini", slug: "gemini" },
  { glyph: "♋\uFE0E", midpointLongitude: 105, name: "Cancer", slug: "cancer" },
  { glyph: "♌\uFE0E", midpointLongitude: 135, name: "Leo", slug: "leo" },
  { glyph: "♍\uFE0E", midpointLongitude: 165, name: "Virgo", slug: "virgo" },
  { glyph: "♎\uFE0E", midpointLongitude: 195, name: "Libra", slug: "libra" },
  {
    glyph: "♏\uFE0E",
    midpointLongitude: 225,
    name: "Scorpio",
    slug: "scorpio",
  },
  {
    glyph: "♐\uFE0E",
    midpointLongitude: 255,
    name: "Sagittarius",
    slug: "sagittarius",
  },
  {
    glyph: "♑\uFE0E",
    midpointLongitude: 285,
    name: "Capricorn",
    slug: "capricorn",
  },
  {
    glyph: "♒\uFE0E",
    midpointLongitude: 315,
    name: "Aquarius",
    slug: "aquarius",
  },
  { glyph: "♓\uFE0E", midpointLongitude: 345, name: "Pisces", slug: "pisces" },
];

/** Empty snapshot used before skyfield metadata loads. */
export const EMPTY_SKYFIELD_DETAILS: SkyfieldDetailsSnapshot = {
  bodies: [],
  constellations: [],
};

/** Shared reactive store for skyfield details and live camera listeners. */
export const SKYFIELD_DETAILS_STORE: {
  cameraListeners: Set<
    (pose: {
      altitudeDegrees: number;
      longitudeDegrees: number;
      zoom: number;
    }) => void
  >;
  listeners: Set<() => void>;
  snapshot: SkyfieldDetailsSnapshot;
} = {
  cameraListeners: new Set(),
  listeners: new Set(),
  snapshot: EMPTY_SKYFIELD_DETAILS,
};
