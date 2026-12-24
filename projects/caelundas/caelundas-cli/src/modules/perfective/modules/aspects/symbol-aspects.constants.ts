// 🔐 Private Constants

// 🔑 Public Constants

/** Major aspect names: the five Ptolemaic aspects. */
export const majorAspectNames = [
  "conjunct",
  "opposite",
  "sextile",
  "square",
  "trine",
] as const;

/** Maps each Ptolemaic aspect to its Unicode symbol. */
export const symbolByMajorAspect = {
  conjunct: "☌",
  opposite: "☍",
  sextile: "⚹",
  square: "□",
  trine: "△",
} as const satisfies Record<(typeof majorAspectNames)[number], string>;

/** Minor aspect names. */
export const minorAspectNames = [
  "quincunx",
  "semisextile",
  "semisquare",
  "sesquiquadrate",
] as const;

/** Maps each minor aspect to its Unicode symbol. */
export const symbolByMinorAspect = {
  quincunx: "⚻",
  semisextile: "⚺",
  semisquare: "∠",
  sesquiquadrate: "⚼",
} as const satisfies Record<(typeof minorAspectNames)[number], string>;

/** Specialty aspect names, harmonic divisions by 5, 7, 9. */
export const specialtyAspectNames = [
  "biquintile",
  "decile",
  "novile",
  "quintile",
  "septile",
  "tredecile",
  "undecile",
] as const;

/** Maps each harmonic aspect to its symbol. */
export const symbolBySpecialtyAspect = {
  biquintile: "±",
  decile: "⊥",
  novile: "N",
  quintile: "⬠",
  septile: "S",
  tredecile: "∓",
  undecile: "U",
} as const satisfies Record<(typeof specialtyAspectNames)[number], string>;

/** Maps each declination aspect to its symbol. */
export const symbolByDeclinationAspect = {
  contraparallel: "⋕",
  parallel: "∥",
} as const satisfies Record<"contraparallel" | "parallel", string>;

/** Triple aspect pattern names. */
export const tripleAspects = [
  "grand trine",
  "hammer",
  "t-square",
  "yod",
] as const;

/** Maps three-planet aspect patterns to their symbols. */
export const symbolByTripleAspect = {
  "grand trine": "△",
  hammer: "🔨",
  "t-square": "⊤",
  yod: "⚛",
} as const satisfies Record<(typeof tripleAspects)[number], string>;

/** Quadruple aspect pattern names. */
export const quadrupleAspects = [
  "boomerang",
  "butterfly",
  "cradle",
  "grand cross",
  "hourglass",
  "kite",
  "mystic rectangle",
] as const;

/** Maps four-planet aspect patterns to their symbols. */
export const symbolByQuadrupleAspect = {
  boomerang: "🪃",
  butterfly: "🦋",
  cradle: "🛏",
  "grand cross": "➕",
  hourglass: "⏳",
  kite: "🪁",
  "mystic rectangle": "🚪",
} as const satisfies Record<(typeof quadrupleAspects)[number], string>;

/** Maps five-planet aspect patterns to their symbols. */
export const symbolByQuintupleAspect = {
  pentagram: "⭐",
} as const;

/** Maps six-planet aspect patterns to their symbols. */
export const symbolBySextupleAspect = {
  hexagram: "🔯",
} as const;

/** Maps stelliums (3+ planets together) to emoji. */
export const symbolByStellium = {
  "decuple stellium": "❇️",
  "duodecuple stellium": "🎆",
  "nonuple stellium": "✳️",
  "octuple stellium": "✴️",
  "quadruple stellium": "🌟",
  "quintuple stellium": "⭐",
  "septuple stellium": "🌠",
  "sextuple stellium": "💫",
  "triple stellium": "✨",
  "undecuple stellium": "🎇",
} as const;
