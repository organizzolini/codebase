// 🔐 Private Constants

import { typedObjectKeys } from "./symbol-keys.utilities";

// 🔑 Public Constants

/** Maps each zodiac sign to its Unicode symbol. */
export const symbolBySign = {
  aquarius: "♒︎",
  aries: "♈",
  cancer: "♋︎",
  capricorn: "♑︎",
  gemini: "♊︎",
  leo: "♌︎",
  libra: "♎︎",
  pisces: "♓︎",
  sagittarius: "♐︎",
  scorpio: "♏︎",
  taurus: "♉︎",
  virgo: "♍︎",
} as const;

/** Maps each decan number (1-3) to its emoji. */
export const symbolByDecan = {
  "1": "1️⃣",
  "2": "2️⃣",
  "3": "3️⃣",
} as const;

/** Maps each classical and modern planet to its Unicode symbol. */
export const symbolByPlanet = {
  jupiter: "♃",
  mars: "♂️",
  mercury: "☿",
  moon: "🌙",
  neptune: "♆",
  pluto: "♇",
  saturn: "♄",
  sun: "☀️",
  uranus: "♅",
  venus: "♀️",
} as const;

/** Maps each asteroid to its Unicode symbol. */
export const symbolByAsteroid = {
  astraea: "⯙",
  ceres: "⚳",
  chiron: "⚷",
  eris: "⯰",
  gonggong: "🝽",
  haumea: "🝻",
  hebe: "⬡",
  hygiea: "⯚",
  ixion: "⬢",
  juno: "⚵",
  lilith: "⚸",
  makemake: "🝼",
  nessus: "⯜",
  orcus: "🝿",
  pallas: "⚴",
  pholus: "⯛",
  quaoar: "🝾",
  sedna: "⯲",
  typhon: "⬟",
  vesta: "⚶",
} as const;

/** Maps lunar nodes and apsides to their symbols. */
export const symbolByNode = {
  "lunar apogee": "🌚",
  "lunar perigee": "🌝",
  "north lunar node": "☊",
  "south lunar node": "☋",
} as const;

/** Maps every celestial body to its symbol. */
export const symbolByBody = {
  ...symbolByPlanet,
  ...symbolByAsteroid,
  ...symbolByNode,
} as const;

/** Maps lunar phases to their emoji. */
export const symbolByLunarPhase = {
  "first quarter": "🌓",
  full: "🌕",
  "last quarter": "🌗",
  new: "🌑",
  "waning crescent": "🌘",
  "waning gibbous": "🌖",
  "waxing crescent": "🌒",
  "waxing gibbous": "🌔",
} as const;

/** Zodiac sign names in tropical order, starting with Aries (0°). */
export const signs = typedObjectKeys(symbolBySign);

/**
 * Array of lunar node names.
 * Includes ascending/descending nodes and apogee/perigee points.
 */
export const nodes = typedObjectKeys(symbolByNode);

/** All tracked celestial bodies: planets, asteroids, comets, and nodes. */
export const bodies = typedObjectKeys(symbolByBody);

/**
 * Array of lunar phase names in order through the lunar month.
 */
export const lunarPhases = typedObjectKeys(symbolByLunarPhase);
