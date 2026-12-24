// 🔐 Private Constants

// 🔑 Public Constants

/** How each group of aspect is stroked. */
export const ASPECT_STROKES = {
  compound: { alpha: 0.9, width: 2 },
  major: { alpha: 0.78, width: 1.35 },
  minor: { alpha: 0.6, dash: [4, 4], width: 1.35 },
  specialty: { alpha: 0.6, dash: [2, 3], width: 1.35 },
} as const;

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

/** Files of the aspects whose symbol another aspect also uses. */
export const SKYFIELD_ASPECT_FILES: Readonly<Record<string, string>> = {
  "5_body": "quintuple-stellium-icon.svg",
  grand_trine: "grand-trine-icon.svg",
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

/** Outline color of a phase whose planet has no dignity loaded. */
export const SKYFIELD_NEUTRAL_OUTLINE_COLOR = "#e2e8f0";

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
