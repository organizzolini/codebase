import {
  SKYFIELD_BODIES,
  ZODIAC_SIGNS,
} from "../../hooks/use-skyfield/skyfield.constants";

import type {
  SkyfieldDignityStyle,
  SkyfieldSynodicStyle,
} from "../../hooks/use-skyfield/skyfield.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Known Skyfield body slugs for constant-time lookup. */
export const SKYFIELD_BODY_SLUGS: ReadonlySet<string> = new Set(
  SKYFIELD_BODIES.map((body) => body.slug),
);

/** Body slugs belonging to each `body_*` class or subgroup tag. */
export const SKYFIELD_BODY_CLASS_SLUGS: Readonly<
  Record<string, readonly string[]>
> = {
  body_asteroid: ["ceres", "pallas", "juno", "vesta", "chiron"],
  body_luminary: ["sun", "moon"],
  body_planet: [
    "mercury",
    "venus",
    "mars",
    "jupiter",
    "saturn",
    "uranus",
    "neptune",
    "pluto",
  ],
  body_planet_inner: ["mercury", "venus", "mars", "jupiter", "saturn"],
  body_planet_inner_personal: ["mercury", "venus", "mars"],
  body_planet_inner_social: ["jupiter", "saturn"],
  body_planet_outer: ["uranus", "neptune", "pluto"],
  body_planet_polarity_benefic: ["venus", "jupiter"],
  body_planet_polarity_malefic: ["mars", "saturn"],
  body_point: [
    "lilith",
    "north_lunar_node",
    "south_lunar_node",
    "lunar_apogee",
    "lunar_perigee",
  ],
};

/** Known tropical zodiac sign slugs for constant-time lookup. */
export const ZODIAC_SIGN_SLUGS: ReadonlySet<string> = new Set(
  ZODIAC_SIGNS.map((sign) => sign.slug),
);

/** Fallback anchor when `LayoutSkyfield` mounts standalone without a route host. */
export const DEFAULT_SKYFIELD_ANCHOR = new Date("2026-01-01T00:00:00.000Z");

/** No-op toolbar navigation handler when `LayoutSkyfield` renders standalone. */
export const NOOP_NAVIGATION = (): void => {};

/** Static aspect style lookup (color, glyph, group, name) for client aspect chords. */
export const SKYFIELD_ASPECT_STYLES: Readonly<
  Record<
    string,
    Readonly<{
      color: string;
      glyph: string;
      group: "major" | "minor" | "specialty";
      name: string;
    }>
  >
> = {
  biquintile: {
    color: "#e879f9",
    glyph: "±\uFE0E",
    group: "specialty",
    name: "Biquintile",
  },
  conjunct: {
    color: "#fbbf24",
    glyph: "☌\uFE0E",
    group: "major",
    name: "Conjunction",
  },
  decile: {
    color: "#5eead4",
    glyph: "⊥\uFE0E",
    group: "specialty",
    name: "Decile",
  },
  novile: {
    color: "#86efac",
    glyph: "N",
    group: "specialty",
    name: "Novile",
  },
  opposite: {
    color: "#fb7185",
    glyph: "☍\uFE0E",
    group: "major",
    name: "Opposition",
  },
  quincunx: {
    color: "#f472b6",
    glyph: "⚻\uFE0E",
    group: "minor",
    name: "Quincunx",
  },
  quintile: {
    color: "#f0abfc",
    glyph: "⬠\uFE0E",
    group: "specialty",
    name: "Quintile",
  },
  semisextile: {
    color: "#a78bfa",
    glyph: "⚺\uFE0E",
    group: "minor",
    name: "Semisextile",
  },
  semisquare: {
    color: "#fb923c",
    glyph: "∠\uFE0E",
    group: "minor",
    name: "Semisquare",
  },
  septile: {
    color: "#d8b4fe",
    glyph: "S",
    group: "specialty",
    name: "Septile",
  },
  sesquiquadrate: {
    color: "#f97316",
    glyph: "⚼\uFE0E",
    group: "minor",
    name: "Sesquiquadrate",
  },
  sextile: {
    color: "#38bdf8",
    glyph: "⚹\uFE0E",
    group: "major",
    name: "Sextile",
  },
  square: {
    color: "#f87171",
    glyph: "□\uFE0E",
    group: "major",
    name: "Square",
  },
  tredecile: {
    color: "#67e8f9",
    glyph: "∓\uFE0E",
    group: "specialty",
    name: "Tredecile",
  },
  trine: {
    color: "#60a5fa",
    glyph: "△\uFE0E",
    group: "major",
    name: "Trine",
  },
  undecile: {
    color: "#a3e635",
    glyph: "U",
    group: "specialty",
    name: "Undecile",
  },
};

/** Fallback lunar elongation angles when body coordinates are unavailable. */
export const FALLBACK_LUNAR_PHASE_ANGLES: Readonly<Record<string, number>> = {
  "first-quarter": 90,
  full: 180,
  "last-quarter": 270,
  new: 0,
  "third-quarter": 270,
  "waning-crescent": 315,
  "waning-gibbous": 225,
  "waxing-crescent": 45,
  "waxing-gibbous": 135,
};

/** Arc styling for clockwise (prograde) and counterclockwise (retrograde) body rings. */
export const SKYFIELD_MOTION_STYLES = {
  prograde: {
    color: "#38bdf8",
    direction: "clockwise",
    label: "prograde",
    minimumRing: 10.5,
    opacity: "0.78",
    scale: 2.6,
    sign: 1,
    sweep: "1",
    width: "1.35",
  },
  retrograde: {
    color: "#fb7185",
    direction: "counterclockwise",
    label: "retrograde",
    minimumRing: 10.5,
    opacity: "0.95",
    scale: 2.6,
    sign: -1,
    sweep: "0",
    width: "1.6",
  },
} as const;

/** Dignity colors, weakest red to strongest blue, spaced for color blindness. */
export const SKYFIELD_DIGNITY_STYLES: Readonly<
  Record<string, SkyfieldDignityStyle>
> = {
  detriment: { color: "#c41c38", name: "Detriment", reason: "weak in" },
  domicile: { color: "#4c7df0", name: "Domicile", reason: "at home in" },
  exaltation: { color: "#47d19a", name: "Exaltation", reason: "honored in" },
  fall: { color: "#eb7500", name: "Fall", reason: "lowered in" },
  peregrine: { color: "#fff176", name: "Peregrine", reason: "no dignity in" },
};

/** Radius of the circle the synodic polygons are sized to match. */
export const SKYFIELD_OUTLINE_RADIUS = 10;

/** Outline sizes, in body radii, clearing the arrows or the glow. */
export const SKYFIELD_OUTLINE_SIZES = { arrows: 4, glow: 3 } as const;

/** Farthest each event kind's shape reaches, in body radii. */
export const SKYFIELD_SHAPE_REACHES = {
  dignity: 0,
  helios: 3.1,
  lunar_apsis: 3.5,
  lunar_phase: 3.3,
  motion: 3.4,
  // Outlines are sized by what they surround.
  synodic: 0,
} as const;

/** Outline color of a phase whose planet has no dignity loaded. */
export const SKYFIELD_NEUTRAL_OUTLINE_COLOR = "#e2e8f0";

/** Each synodic stage's polygon and words, momentary stages before spans. */
export const SKYFIELD_SYNODIC_STYLES: readonly SkyfieldSynodicStyle[] = [
  {
    name: "Brightest",
    points: "0,-10.7 8.4,-6.7 10.4,2.4 4.6,9.7 -4.6,9.7 -10.4,2.4 -8.4,-6.7",
    reason: "shining its strongest",
    slug: "brightest",
  },
  {
    name: "Elongation",
    points: "5.5,-9.5 11,0 5.5,9.5 -5.5,9.5 -11,0 -5.5,-9.5",
    reason: "farthest from the Sun",
    slug: "elongation",
  },
  {
    name: "Opposition",
    points: "5.5,-9.5 11,0 5.5,9.5 -5.5,9.5 -11,0 -5.5,-9.5",
    reason: "opposite the Sun",
    slug: "opposition",
  },
  {
    name: "Conjunction",
    points: "0,-13.4 10.8,0 0,13.4 -10.8,0",
    reason: "lined up with the Sun",
    slug: "conjunction",
  },
  {
    name: "Rise or set",
    points: "8.9,-8.9 8.9,8.9 -8.9,8.9 -8.9,-8.9",
    reason: "entering or leaving view beside the Sun",
    slug: "rise-and-set",
  },
  {
    name: "Widening",
    points: "0,-11.5 10.9,-3.6 6.8,9.3 -6.8,9.3 -10.9,-3.6",
    reason: "moving away from the Sun",
    slug: "widening",
  },
  {
    name: "Closing",
    points: "4,-9.7 9.7,-4 9.7,4 4,9.7 -4,9.7 -9.7,4 -9.7,-4 -4,-9.7",
    reason: "moving toward the Sun",
    slug: "closing",
  },
];

/** Tag prefixes that attach motion and synodic details to bodies. */
export const SKYFIELD_BODY_EVENT_PREFIXES = [
  ["planetary_direction_", "motion"],
  ["planetary_synodic_", "synodic"],
] as const;

/** Tag prefixes read while an event lasts, which adds dignity. */
export const SKYFIELD_STAY_EVENT_PREFIXES = [
  ...SKYFIELD_BODY_EVENT_PREFIXES,
  ["sign_dignity_", "dignity"],
] as const;

/** Luminary and lunar-node slugs plotted whenever an eclipse event is active. */
export const SKYFIELD_ECLIPSE_BODY_SLUGS = [
  "sun",
  "moon",
  "north_lunar_node",
  "south_lunar_node",
] as const;

/** Default reference body slugs seeded by eclipse, lunar, and synodic filter hints. */
export const SKYFIELD_DOMAIN_BODY_SLUGS = [
  ["eclipse", SKYFIELD_ECLIPSE_BODY_SLUGS],
  ["lunar", ["sun", "moon"]],
  ["planetary_synodic", ["sun", "mercury", "venus", "mars"]],
] as const;

/** Wheel of the Year tokens unlocked by each `yearly_*` tag prefix. */
export const SKYFIELD_WHEEL_TAG_TOKENS = [
  ["yearly_eighths", ["eighths"]],
  ["yearly_hexadecan", ["eighths", "hexadecans"]],
  ["yearly_interval", ["eighths", "hexadecans", "intervals"]],
] as const;

/** Wheel of the Year tokens seeded from `yearly_*` filter hints. */
export const SKYFIELD_YEARLY_HINT_PATTERNS = [
  [/(?:eighths|interval)/u, "eighths"],
  [/(?:hexadecan|interval)/u, "hexadecans"],
  [/interval/u, "intervals"],
  [/helios/u, "helios"],
] as const;
