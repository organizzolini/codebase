// 🔐 Private Constants

import { typedObjectKeys, typedRecord } from "./symbol-keys.utilities";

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

/** Mercury to Pluto, the planets with orbital points of their own. */
export const orbitalPointPlanets = [
  "mercury",
  "venus",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
  "pluto",
] as const;

/** Each planetary orbital point kind's mark, joined to the planet's symbol. */
export const symbolByOrbitalPointKind = {
  aphelion: "❄️",
  "north node": "☊",
  perihelion: "🔥",
  "second focus": "◉",
  "south node": "☋",
} as const;

/** Every planet's five orbital points, planet by planet, with symbols. */
export const orbitalPoints = orbitalPointPlanets.flatMap((planet) =>
  typedObjectKeys(symbolByOrbitalPointKind).map((kind) => ({
    kind,
    name: `${planet} ${kind}` as const,
    planet,
    symbol: `${symbolByPlanet[planet]}${symbolByOrbitalPointKind[kind]}`,
  })),
);

/** Maps each geocentric planetary orbital point to its composite symbol. */
export const symbolByOrbitalPoint = typedRecord(
  orbitalPoints.map(({ name, symbol }) => [name, symbol] as const),
);

/** Maps each deep-sky point to its symbol. */
export const symbolByDeepSkyPoint = {
  "andromeda galaxy": "✵",
  "cmb dipole apex": "✧",
  "crab nebula": "✸",
  "dipole repeller": "✼",
  "galactic center": "✺",
  "galactic north pole": "✻",
  "great attractor": "⊛",
  "orion nebula": "❂",
  pleiades: "✽",
  "shapley attractor": "✹",
  "solar apex": "➶",
  "supergalactic center": "✷",
} as const;

/** Maps every calculated point beyond Lilith to its symbol. */
export const symbolByCalculatedPoint = {
  "earth aphelion": "🌍❄️",
  "earth perihelion": "🌍🔥",
  "interpolated lunar apogee": "◕",
  "interpolated lunar perigee": "◒",
  "lunar apogee": "🌚",
  "lunar perigee": "🌝",
  "mean lunar node": "◔",
  "north lunar node": "☊",
  "south lunar node": "☋",
  ...symbolByOrbitalPoint,
  ...symbolByDeepSkyPoint,
} as const;

/** Maps every celestial body to its symbol. */
export const symbolByBody = {
  ...symbolByPlanet,
  ...symbolByAsteroid,
  ...symbolByCalculatedPoint,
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
 * Array of calculated point names.
 * Includes nodes, apsides, foci, and deep-sky points.
 */
export const calculatedPoints = typedObjectKeys(symbolByCalculatedPoint);

/** All tracked celestial bodies: planets, asteroids, comets, and calculated points. */
export const bodies = typedObjectKeys(symbolByBody);

/**
 * Array of lunar phase names in order through the lunar month.
 */
export const lunarPhases = typedObjectKeys(symbolByLunarPhase);
