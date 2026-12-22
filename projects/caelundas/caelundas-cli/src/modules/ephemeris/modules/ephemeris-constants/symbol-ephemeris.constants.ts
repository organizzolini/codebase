// 🔐 Private Constants

import { z } from "zod";

// 🔑 Public Constants

/** The zodiac signs, in alphabetical order. */
export const signs = [
  "aquarius",
  "aries",
  "cancer",
  "capricorn",
  "gemini",
  "leo",
  "libra",
  "pisces",
  "sagittarius",
  "scorpio",
  "taurus",
  "virgo",
] as const;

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
} as const satisfies Record<(typeof signs)[number], string>;

/** Maps each decan number (1-3) to its emoji. */
export const symbolByDecan = {
  "1": "1️⃣",
  "2": "2️⃣",
  "3": "3️⃣",
} as const;

/** The classical and modern planets. */
export const planets = [
  "jupiter",
  "mars",
  "mercury",
  "moon",
  "neptune",
  "pluto",
  "saturn",
  "sun",
  "uranus",
  "venus",
] as const;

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
} as const satisfies Record<(typeof planets)[number], string>;

/** The asteroids and other minor bodies. */
export const asteroids = [
  "astraea",
  "ceres",
  "chiron",
  "eris",
  "gonggong",
  "haumea",
  "hebe",
  "hygiea",
  "ixion",
  "juno",
  "lilith",
  "makemake",
  "nessus",
  "orcus",
  "pallas",
  "pholus",
  "quaoar",
  "sedna",
  "typhon",
  "vesta",
] as const;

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
} as const satisfies Record<(typeof asteroids)[number], string>;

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

/** The kinds of a planet's orbital points. */
export const orbitalPointKinds = [
  "aphelion",
  "empty focus",
  "north node",
  "perihelion",
  "south node",
] as const;

/** Each planetary orbital point kind's mark, joined to the planet's symbol. */
export const symbolByOrbitalPointKind = {
  aphelion: "❄️",
  "empty focus": "◉",
  "north node": "☊",
  perihelion: "🔥",
  "south node": "☋",
} as const satisfies Record<(typeof orbitalPointKinds)[number], string>;

/** Every planet's five orbital points, planet by planet, with symbols. */
export const orbitalPoints = orbitalPointPlanets.flatMap((planet) =>
  orbitalPointKinds.map((kind) => ({
    kind,
    name: `${planet} ${kind}` as const,
    planet,
    symbol: `${symbolByPlanet[planet]}${symbolByOrbitalPointKind[kind]}`,
  })),
);

/** Every planet's orbital points' names. */
export const orbitalPointNames = orbitalPoints.map(({ name }) => name);

/** Maps each geocentric planetary orbital point to its composite symbol. */
export const symbolByOrbitalPoint = z
  .record(z.enum(orbitalPointNames), z.string())
  .parse(
    Object.fromEntries(orbitalPoints.map(({ name, symbol }) => [name, symbol])),
  );

/** The deep-sky points. */
export const deepSkyPoints = [
  "andromeda galaxy",
  "cmb dipole apex",
  "crab nebula",
  "dipole repeller",
  "galactic center",
  "galactic north pole",
  "great attractor",
  "orion nebula",
  "pleiades",
  "shapley attractor",
  "solar apex",
  "supergalactic center",
] as const;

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
} as const satisfies Record<(typeof deepSkyPoints)[number], string>;

/** The calculated points that are neither orbital nor deep-sky. */
export const namedCalculatedPoints = [
  "earth aphelion",
  "earth perihelion",
  "interpolated lunar apogee",
  "interpolated lunar perigee",
  "lunar apogee",
  "lunar perigee",
  "mean lunar node",
  "north lunar node",
  "south lunar node",
] as const;

/** Calculated point names: nodes, apsides, foci and deep-sky points. */
export const calculatedPoints = [
  ...namedCalculatedPoints,
  ...orbitalPointNames,
  ...deepSkyPoints,
];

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
} as const satisfies Record<(typeof calculatedPoints)[number], string>;

/** All tracked celestial bodies: planets, asteroids and calculated points. */
export const bodies = [...planets, ...asteroids, ...calculatedPoints];

/** Maps every celestial body to its symbol. */
export const symbolByBody = {
  ...symbolByPlanet,
  ...symbolByAsteroid,
  ...symbolByCalculatedPoint,
} as const satisfies Record<(typeof bodies)[number], string>;

/** Lunar phase names. */
export const lunarPhases = [
  "first quarter",
  "full",
  "last quarter",
  "new",
  "waning crescent",
  "waning gibbous",
  "waxing crescent",
  "waxing gibbous",
] as const;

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
} as const satisfies Record<(typeof lunarPhases)[number], string>;
