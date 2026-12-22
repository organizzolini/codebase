// 🔐 Private Constants

// 🔑 Public Constants

/** Exponential damping rate for smooth camera transitions. */
export const CAMERA_DAMPING_RATE = 12;

/** Exponential damping rate for planetary and sidereal transitions. */
export const BODY_MOTION_DAMPING_RATE = 8;

/** Pixel threshold below which animated body coordinates snap. */
export const BODY_SETTLE_PIXELS = 0.25;

/** Radians per degree. */
export const RADIANS_PER_DEGREE = Math.PI / 180;

/** Offset added to altBottom so default 0° centers at 45° declination. */
export const DEFAULT_CENTER_ALTITUDE_OFFSET = 45;

/** Minimum zoom level fitting the entire ecliptic and sky dome. */
export const MINIMUM_ZOOM = 0.2;

/** Maximum zoom level. */
export const MAXIMUM_ZOOM = 12;

/** Threshold below which the camera animation snaps and stops. */
export const SETTLE_EPSILON = 0.002;

/** Hipparcos numbers of Celaeno, Electra, Taygeta, Maia, Asterope, Merope, Alcyone, Atlas, Pleione. */
export const PLEIADES_HIPPARCOS_NUMBERS = [
  17_489, 17_499, 17_531, 17_573, 17_579, 17_608, 17_702, 17_847, 17_851,
] as const;

/** SVG highlight of a Pleiades star, see-through so overlapping ones read. */
export const PLEIADES_HIGHLIGHT_ATTRIBUTES = {
  fill: "#7dd3fc",
  "fill-opacity": "0.5",
  stroke: "#7dd3fc",
  "stroke-width": "1.5",
  "vector-effect": "non-scaling-stroke",
} as const;

/** Clean sans-serif stack for skyfield labels paired with glyph icons. */
export const SKYFIELD_LABEL_FONT = "system-ui,sans-serif";

/** Standard XML namespace for SVG DOM element creation. */
export const SKYFIELD_SVG_NAMESPACE = "http://www.w3.org/2000/svg";

/** System emoji font stack for SVG text in Emojis mode. */
export const SKYFIELD_EMOJI_FONT = "system-ui,emoji,sans-serif";

/** Canonical Caelundas emoji symbols for the plotted skyfield bodies. */
export const SKYFIELD_BODY_EMOJIS: Readonly<Record<string, string>> = {
  ceres: "⚳",
  chiron: "⚷",
  juno: "⚵",
  jupiter: "♃",
  lilith: "⚸",
  lunar_apogee: "🌚",
  lunar_perigee: "🌝",
  mars: "♂\uFE0F",
  mercury: "☿",
  moon: "🌙",
  neptune: "♆",
  north_lunar_node: "☊",
  pallas: "⚴",
  pluto: "♇",
  saturn: "♄",
  south_lunar_node: "☋",
  sun: "☀\uFE0F",
  uranus: "♅",
  venus: "♀\uFE0F",
  vesta: "⚶",
};

/** Canonical Caelundas emoji symbols for the tropical zodiac signs. */
export const SKYFIELD_SIGN_EMOJIS: Readonly<Record<string, string>> = {
  aquarius: "♒\uFE0F",
  aries: "♈\uFE0F",
  cancer: "♋\uFE0F",
  capricorn: "♑\uFE0F",
  gemini: "♊\uFE0F",
  leo: "♌\uFE0F",
  libra: "♎\uFE0F",
  pisces: "♓\uFE0F",
  sagittarius: "♐\uFE0F",
  scorpio: "♏\uFE0F",
  taurus: "♉\uFE0F",
  virgo: "♍\uFE0F",
};

/** Canonical Caelundas emoji symbols for the Wheel of the Year. */
export const SKYFIELD_WHEEL_EMOJIS: Readonly<Record<string, string>> = {
  autumn: "🍂",
  beltane: "🌼",
  imbolc: "🐑",
  lammas: "🌾",
  samhain: "🎃",
  spring: "🌸",
  summer: "🌞",
  winter: "☃\uFE0F",
};

/** Canonical Caelundas symbols for simple and compound skyfield aspects. */
export const SKYFIELD_ASPECT_EMOJIS: Readonly<Record<string, string>> = {
  "3_body": "✨",
  "4_body": "🌟",
  "5_body": "⭐",
  "6_body": "💫",
  "7_body": "🌠",
  biquintile: "±",
  boomerang: "🪃",
  butterfly: "🦋",
  conjunct: "☌",
  cradle: "🛏",
  decile: "⊥",
  grand_cross: "➕",
  grand_trine: "△",
  hammer: "🔨",
  hexagram: "🔯",
  hourglass: "⏳",
  kite: "🪁",
  mystic_rectangle: "🚪",
  novile: "N",
  opposite: "☍",
  opposition: "☍",
  pentagram: "⭐",
  quadruple: "🌟",
  quincunx: "⚻",
  quintile: "⬠",
  quintuple: "⭐",
  semisextile: "⚺",
  semisquare: "∠",
  septile: "S",
  sesquiquadrate: "⚼",
  sextile: "⚹",
  sextuple: "💫",
  square: "□",
  stellium: "🎆",
  t_square: "⊤",
  tredecile: "∓",
  trine: "△",
  triple: "✨",
  undecile: "U",
  yod: "⚛",
};
