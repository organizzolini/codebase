// 🔐 Private Constants

// 🔑 Public Constants

/** Radians per degree. */
export const RADIANS_PER_DEGREE = Math.PI / 180;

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

/** System emoji font stack for text in Emojis mode. */
export const SKYFIELD_EMOJI_FONT = "system-ui,emoji,sans-serif";

/** The dark outline behind words and about bodies. */
export const SKYFIELD_HALO_COLOR = "#04060f";

/** Clean sans-serif stack for skyfield labels paired with glyph icons. */
export const SKYFIELD_LABEL_FONT = "system-ui,sans-serif";
