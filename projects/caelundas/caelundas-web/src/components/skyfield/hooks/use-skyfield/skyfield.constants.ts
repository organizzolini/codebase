import type { CalendarEventRecord } from "../../../calendar-frame/events-api.types";
import type {
  SkyfieldDrawn,
  SkyfieldProjected,
} from "../use-skyfield-camera/use-skyfield-camera.types";
import type {
  ConstellationListing,
  SkyfieldAlmanacSnapshot,
  SkyfieldBodyListing,
  SkyfieldCameraGesture,
  SkyfieldCameraPose,
  SkyfieldDetailsSnapshot,
  SkyfieldDrawnPose,
  SkyfieldPlaybackKeyframe,
  SkyfieldPlaybackSpeed,
  SkyfieldPlaybackState,
  SkyfieldProjectionName,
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
  boundaries: false,
  boundaryColor: "#ffffff",
  boundaryOpacity: 0.24,
  boundaryWidth: 0.8,
  debug: false,
  ecliptic: true,
  eclipticColor: "#ffffff",
  eclipticOpacity: 0.12,
  eclipticWidth: 1,
  faintestMagnitude: 6.5,
  lineColor: "#ffffff",
  lineOpacity: 0.24,
  lines: true,
  lineWidth: 0.8,
  pixelsPerSecond: 3,
  pole: "north",
  projection: "stereographic",
  skyOpacity: 0.25,
  standardParallelDegrees: 0,
  starScale: 1,
  verticalFieldOfViewDegrees: 90,
} as const;

/** The default observer: the north pole, New York longitude. */
export const DEFAULT_OBSERVER = {
  latitudeDegrees: 90,
  longitudeDegrees: -74,
} as const;

/** Minimum vertical field of view (12× zoom). */
export const MINIMUM_FIELD_OF_VIEW_DEGREES = 7.5;

/** Most polar maps' maximum vertical field of view (0.2× zoom). */
export const MAXIMUM_FIELD_OF_VIEW_DEGREES = 450;

/** Maximum vertical field of view elsewhere (0.12× zoom), fitting phones. */
export const WHOLE_MAP_FIELD_OF_VIEW_DEGREES = 750;

/** Each map's maximum vertical field of view. */
export const WIDEST_FIELDS_OF_VIEW: Readonly<
  Record<SkyfieldProjectionName, number>
> = {
  // The widest of the maps about a pole, fitting phones at 0.15× zoom.
  azimuthalEquidistant: 600,
  equirectangular: WHOLE_MAP_FIELD_OF_VIEW_DEGREES,
  gnomonic: MAXIMUM_FIELD_OF_VIEW_DEGREES,
  hammer: WHOLE_MAP_FIELD_OF_VIEW_DEGREES,
  lambertEqualArea: MAXIMUM_FIELD_OF_VIEW_DEGREES,
  mercator: WHOLE_MAP_FIELD_OF_VIEW_DEGREES,
  mollweide: WHOLE_MAP_FIELD_OF_VIEW_DEGREES,
  orthographic: MAXIMUM_FIELD_OF_VIEW_DEGREES,
  stereographic: MAXIMUM_FIELD_OF_VIEW_DEGREES,
};

/** The celestial poles a sky is drawn about, the default first. */
export const SKYFIELD_POLES = ["north", "south"] as const;

/** The highest standard parallel: at 90° a grid has no width. */
export const MAXIMUM_STANDARD_PARALLEL_DEGREES = 80;

/** Multiplier applied per zoom button step. */
export const ZOOM_STEP_FACTOR = 0.88;

/** Altitude step fraction of current field of view. */
export const ALTITUDE_STEP_FRACTION = 0.08;

/** Longitude step fraction of current field of view. */
export const LONGITUDE_STEP_FRACTION = 0.1;

/** Preset `altBottom` placing Polaris at screen center. */
export const WHOLE_ECLIPTIC_ALTITUDE_OFFSET = 45;

/** Preset vertical field of view framing the full ecliptic. */
export const WHOLE_ECLIPTIC_FIELD_OF_VIEW = 225;

/** Earth's J2000 axial obliquity in degrees. */
export const OBLIQUITY_DEGREES = 23.44;

/** Greenwich's sidereal angle at the J2000 epoch, in degrees. */
export const EPOCH_SIDEREAL_DEGREES = 280.460_618_37;

/** The J2000 epoch, as a Unix timestamp. */
export const EPOCH_MILLISECONDS = Date.UTC(2000, 0, 1, 12);

/** How far the sky turns in a minute, in degrees. */
export const SIDEREAL_DEGREES_PER_MINUTE = 360.985_647_366_29 / 1440;

// ⏱ Page

export const MILLISECONDS_PER_MINUTE = 60_000;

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
 * Constellations with figures, grouped by astronomical sky region.
 */
export const CONSTELLATIONS: readonly ConstellationListing[] = [
  { name: "Andromeda", region: "northern", zodiac: false },
  { name: "Antlia", region: "southern", zodiac: false },
  { name: "Apus", region: "south-polar", zodiac: false },
  { name: "Aquarius", region: "zodiac", zodiac: true },
  { name: "Aquila", region: "equatorial", zodiac: false },
  { name: "Ara", region: "south-polar", zodiac: false },
  { name: "Aries", region: "zodiac", zodiac: true },
  { name: "Auriga", region: "northern", zodiac: false },
  { name: "Boötes", region: "northern", zodiac: false },
  { name: "Caelum", region: "southern", zodiac: false },
  { name: "Camelopardalis", region: "northern", zodiac: false },
  { name: "Cancer", region: "zodiac", zodiac: true },
  { name: "Canes Venatici", region: "northern", zodiac: false },
  { name: "Canis Major", region: "southern", zodiac: false },
  { name: "Canis Minor", region: "equatorial", zodiac: false },
  { name: "Capricornus", region: "zodiac", zodiac: true },
  { name: "Carina", region: "south-polar", zodiac: false },
  { name: "Cassiopeia", region: "northern", zodiac: false },
  { name: "Centaurus", region: "southern", zodiac: false },
  { name: "Cepheus", region: "northern", zodiac: false },
  { name: "Cetus", region: "equatorial", zodiac: false },
  { name: "Chamaeleon", region: "south-polar", zodiac: false },
  { name: "Circinus", region: "south-polar", zodiac: false },
  { name: "Columba", region: "southern", zodiac: false },
  { name: "Coma Berenices", region: "northern", zodiac: false },
  { name: "Corona Austrina", region: "southern", zodiac: false },
  { name: "Corona Borealis", region: "northern", zodiac: false },
  { name: "Corvus", region: "southern", zodiac: false },
  { name: "Crater", region: "equatorial", zodiac: false },
  { name: "Crux", region: "south-polar", zodiac: false },
  { name: "Cygnus", region: "northern", zodiac: false },
  { name: "Delphinus", region: "equatorial", zodiac: false },
  { name: "Dorado", region: "south-polar", zodiac: false },
  { name: "Draco", region: "northern", zodiac: false },
  { name: "Equuleus", region: "equatorial", zodiac: false },
  { name: "Eridanus", region: "southern", zodiac: false },
  { name: "Fornax", region: "southern", zodiac: false },
  { name: "Gemini", region: "zodiac", zodiac: true },
  { name: "Grus", region: "southern", zodiac: false },
  { name: "Hercules", region: "northern", zodiac: false },
  { name: "Horologium", region: "south-polar", zodiac: false },
  { name: "Hydra", region: "equatorial", zodiac: false },
  { name: "Hydrus", region: "south-polar", zodiac: false },
  { name: "Indus", region: "south-polar", zodiac: false },
  { name: "Lacerta", region: "northern", zodiac: false },
  { name: "Leo", region: "zodiac", zodiac: true },
  { name: "Leo Minor", region: "northern", zodiac: false },
  { name: "Lepus", region: "equatorial", zodiac: false },
  { name: "Libra", region: "zodiac", zodiac: true },
  { name: "Lupus", region: "southern", zodiac: false },
  { name: "Lynx", region: "northern", zodiac: false },
  { name: "Lyra", region: "northern", zodiac: false },
  { name: "Mensa", region: "south-polar", zodiac: false },
  { name: "Microscopium", region: "southern", zodiac: false },
  { name: "Monoceros", region: "equatorial", zodiac: false },
  { name: "Musca", region: "south-polar", zodiac: false },
  { name: "Norma", region: "south-polar", zodiac: false },
  { name: "Octans", region: "south-polar", zodiac: false },
  { name: "Ophiuchus", region: "equatorial", zodiac: false },
  { name: "Orion", region: "equatorial", zodiac: false },
  { name: "Pavo", region: "south-polar", zodiac: false },
  { name: "Pegasus", region: "northern", zodiac: false },
  { name: "Perseus", region: "northern", zodiac: false },
  { name: "Phoenix", region: "south-polar", zodiac: false },
  { name: "Pictor", region: "south-polar", zodiac: false },
  { name: "Pisces", region: "zodiac", zodiac: true },
  { name: "Piscis Austrinus", region: "southern", zodiac: false },
  { name: "Puppis", region: "southern", zodiac: false },
  { name: "Pyxis", region: "southern", zodiac: false },
  { name: "Reticulum", region: "south-polar", zodiac: false },
  { name: "Sagitta", region: "equatorial", zodiac: false },
  { name: "Sagittarius", region: "zodiac", zodiac: true },
  { name: "Scorpius", region: "zodiac", zodiac: true },
  { name: "Sculptor", region: "southern", zodiac: false },
  { name: "Scutum", region: "equatorial", zodiac: false },
  { name: "Serpens", region: "equatorial", zodiac: false },
  { name: "Sextans", region: "equatorial", zodiac: false },
  { name: "Taurus", region: "zodiac", zodiac: true },
  { name: "Telescopium", region: "south-polar", zodiac: false },
  { name: "Triangulum", region: "northern", zodiac: false },
  { name: "Triangulum Australe", region: "south-polar", zodiac: false },
  { name: "Tucana", region: "south-polar", zodiac: false },
  { name: "Ursa Major", region: "northern", zodiac: false },
  { name: "Ursa Minor", region: "northern", zodiac: false },
  { name: "Vela", region: "southern", zodiac: false },
  { name: "Virgo", region: "zodiac", zodiac: true },
  { name: "Volans", region: "south-polar", zodiac: false },
  { name: "Vulpecula", region: "northern", zodiac: false },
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
  { glyph: "⚳\uFE0E", name: "Ceres", slug: "ceres" },
  { glyph: "⚴\uFE0E", name: "Pallas", slug: "pallas" },
  { glyph: "⚵\uFE0E", name: "Juno", slug: "juno" },
  { glyph: "⚶\uFE0E", name: "Vesta", slug: "vesta" },
  { glyph: "⚷\uFE0E", name: "Chiron", slug: "chiron" },
  { glyph: "⚸\uFE0E", name: "Lilith", slug: "lilith" },
  { glyph: "☊\uFE0E", name: "North Lunar Node", slug: "north_lunar_node" },
  { glyph: "☋\uFE0E", name: "South Lunar Node", slug: "south_lunar_node" },
  { glyph: "☾", name: "Lunar Apogee", slug: "lunar_apogee" },
  { glyph: "☽", name: "Lunar Perigee", slug: "lunar_perigee" },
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

/** Playback speeds (simulated time per real second) for the Skyfield Play control. */
export const SKYFIELD_PLAYBACK_SPEEDS: readonly {
  description: string;
  label: string;
  minutesPerSecond: number;
  value: SkyfieldPlaybackSpeed;
}[] = [
  {
    description: "Advance 1 minute per second.",
    label: "1m/s",
    minutesPerSecond: 1,
    value: "1m",
  },
  {
    description: "Advance 15 minutes per second.",
    label: "15m/s",
    minutesPerSecond: 15,
    value: "15m",
  },
  {
    description: "Advance 1 hour per second.",
    label: "1h/s",
    minutesPerSecond: 60,
    value: "1h",
  },
  {
    description: "Advance 6 hours per second.",
    label: "6h/s",
    minutesPerSecond: 360,
    value: "6h",
  },
  {
    description: "Advance 1 day per second (watch the Moon and planets).",
    label: "1d/s",
    minutesPerSecond: 1440,
    value: "1d",
  },
  {
    description: "Advance 3 days per second.",
    label: "3d/s",
    minutesPerSecond: 4320,
    value: "3d",
  },
  {
    description: "Advance 1 week per second (fast seasonal motion).",
    label: "7d/s",
    minutesPerSecond: 10_080,
    value: "7d",
  },
];

/** Lookup of simulated minutes per real second for each playback speed. */
export const SKYFIELD_SPEED_MINUTES_PER_SECOND: Readonly<
  Record<SkyfieldPlaybackSpeed, number>
> = {
  "1d": 1440,
  "1h": 60,
  "1m": 1,
  "3d": 4320,
  "6h": 360,
  "7d": 10_080,
  "15m": 15,
};

/** Default Skyfield playback speed. */
export const DEFAULT_SKYFIELD_PLAYBACK_SPEED: SkyfieldPlaybackSpeed = "1d";

/** Empty playback state before a Skyfield date range is mounted. */
export const EMPTY_SKYFIELD_PLAYBACK: SkyfieldPlaybackState = {
  currentTimeMs: 0,
  loop: true,
  playing: false,
  rangeEndMs: 0,
  rangeStartMs: 0,
  speed: DEFAULT_SKYFIELD_PLAYBACK_SPEED,
};

/** Empty snapshot used before skyfield metadata loads. */
export const EMPTY_SKYFIELD_DETAILS: SkyfieldDetailsSnapshot = {
  bodies: [],
  constellations: [],
  drawnConstellations: new Set(),
  drawnStars: new Set(),
  namedStars: [],
};

/** Empty calendar events list before `calendarEvents` loads for Skyfield. */
export const EMPTY_SKYFIELD_EVENTS: readonly CalendarEventRecord[] = [];

/** How often playback and the camera strips redraw the UI. */
export const UI_SYNC_INTERVAL_MILLISECONDS = 100;

/** Empty almanac snapshot before `useSkyfield` scans loaded `calendarEvents`. */
export const EMPTY_SKYFIELD_ALMANAC: SkyfieldAlmanacSnapshot = {
  aspects: [],
  bodies: [],
  bodyEvents: new Map(),
  eclipses: [],
  signs: [],
  wheel: [],
};

/** Shared reactive store for skyfield details, calendar events, playback, and camera listeners. */
export const SKYFIELD_DETAILS_STORE: {
  almanac: SkyfieldAlmanacSnapshot;
  almanacListeners: Set<() => void>;
  cameraListeners: Set<
    (pose: SkyfieldCameraPose, gesture?: SkyfieldCameraGesture) => void
  >;
  cameraPose: SkyfieldDrawnPose | undefined;
  cameraPoseListeners: Set<() => void>;
  displayedCameraPose: SkyfieldDrawnPose | undefined;
  drawing: SkyfieldDrawn | undefined;
  drawingListeners: Set<() => void>;
  eventListeners: Set<() => void>;
  events: readonly CalendarEventRecord[];
  highlight: string | undefined;
  highlightListeners: Set<() => void>;
  listeners: Set<() => void>;
  playback: SkyfieldPlaybackState;
  playbackClockMs: number;
  /** Playback frames are coming, each of which draws what has changed. */
  playbackDrawing: boolean;
  playbackFrameListeners: Set<(elapsedSeconds?: number) => void>;
  playbackKeyframes: SkyfieldPlaybackKeyframe[];
  playbackLastUiSyncMs: number;
  playbackListeners: Set<() => void>;
  projection: SkyfieldProjected | undefined;
  snapshot: SkyfieldDetailsSnapshot;
} = {
  almanac: EMPTY_SKYFIELD_ALMANAC,
  almanacListeners: new Set(),
  cameraListeners: new Set(),
  cameraPose: undefined,
  cameraPoseListeners: new Set(),
  displayedCameraPose: undefined,
  drawing: undefined,
  drawingListeners: new Set(),
  eventListeners: new Set(),
  events: EMPTY_SKYFIELD_EVENTS,
  highlight: undefined,
  highlightListeners: new Set(),
  listeners: new Set(),
  playback: EMPTY_SKYFIELD_PLAYBACK,
  playbackClockMs: 0,
  playbackDrawing: false,
  playbackFrameListeners: new Set(),
  playbackKeyframes: [],
  playbackLastUiSyncMs: 0,
  playbackListeners: new Set(),
  projection: undefined,
  snapshot: EMPTY_SKYFIELD_DETAILS,
};
