// 🔐 Private Constants

import {
  orbitalPoints,
  symbolByDeepSkyPoint,
} from "../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import {
  typedObjectKeys,
  typedRecord,
} from "../../../ephemeris/modules/ephemeris-constants/symbol-keys.utilities";

import type {
  Asteroid,
  Body,
  CalculatedPoint,
  DeepSkyPoint,
  OrbitalPointKind,
  Sign,
} from "../../../ephemeris/ephemeris.types";
import type { Aspect } from "../../../perfective/modules/aspects/aspects.types";
import type {
  AsteroidSubgroup,
  PointSubgroup,
  TagElement,
} from "../tags/tags.types";

/** The subgroup of each kind of planetary orbital point. */
const SUBGROUP_BY_ORBITAL_POINT_KIND: Record<OrbitalPointKind, PointSubgroup> =
  {
    aphelion: "Planetary Apsis",
    "north node": "Planetary Node",
    perihelion: "Planetary Apsis",
    "second focus": "Planetary Focus",
    "south node": "Planetary Node",
  };

const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;
const MINUTES_PER_YEAR = 365 * MINUTES_PER_DAY;

// 🔑 Public Constants

/** Element of each sign, also carried by events in it. */
export const ELEMENT_BY_SIGN: Record<Sign, TagElement> = {
  aquarius: "Air",
  aries: "Fire",
  cancer: "Water",
  capricorn: "Earth",
  gemini: "Air",
  leo: "Fire",
  libra: "Air",
  pisces: "Water",
  sagittarius: "Fire",
  scorpio: "Water",
  taurus: "Earth",
  virgo: "Earth",
};

/** Modality of each sign, also carried by events in it. */
export const MODALITY_BY_SIGN: Record<Sign, string> = {
  aquarius: "Fixed",
  aries: "Cardinal",
  cancer: "Cardinal",
  capricorn: "Cardinal",
  gemini: "Mutable",
  leo: "Fixed",
  libra: "Cardinal",
  pisces: "Mutable",
  sagittarius: "Mutable",
  scorpio: "Fixed",
  taurus: "Fixed",
  virgo: "Mutable",
};

/** Element polarity: fire and air positive; earth and water negative. */
export const POLARITY_BY_ELEMENT: Readonly<Record<TagElement, string>> = {
  Air: "Positive",
  Earth: "Negative",
  Fire: "Positive",
  Water: "Negative",
};

/** Where beneath Yearly, and in which season, each annual solar cycle point sits. */
export const KIND_AND_SEASON_BY_SOLAR_CYCLE_POINT: Readonly<
  Record<string, readonly [kind: readonly string[], season: string]>
> = {
  "Autumnal Equinox": [["Quarters", "Equinox"], "Autumn"],
  Beltane: [["Eighths"], "Spring"],
  "Eleventh Hexadecan": [["Hexadecan"], "Autumn"],
  "Fifteenth Hexadecan": [["Hexadecan"], "Winter"],
  "Fifth Hexadecan": [["Hexadecan"], "Summer"],
  "First Hexadecan": [["Hexadecan"], "Spring"],
  Imbolc: [["Eighths"], "Winter"],
  Lammas: [["Eighths"], "Summer"],
  "Ninth Hexadecan": [["Hexadecan"], "Autumn"],
  Samhain: [["Eighths"], "Autumn"],
  "Seventh Hexadecan": [["Hexadecan"], "Summer"],
  "Summer Solstice": [["Quarters", "Solstice"], "Summer"],
  "Third Hexadecan": [["Hexadecan"], "Spring"],
  "Thirteenth Hexadecan": [["Hexadecan"], "Winter"],
  "Vernal Equinox": [["Quarters", "Equinox"], "Spring"],
  "Winter Solstice": [["Quarters", "Solstice"], "Winter"],
};

/** The half of a sign each raw peak tag names. */
export const HALF_NAME_BY_RAW_TAG: Readonly<Record<string, string>> = {
  "After Peak": "Second Half",
  "Before Peak": "First Half",
};

/** Signs each planet is dignified or debilitated in, strongest first. */
export const SIGNS_BY_DIGNITY_BY_PLANET: Readonly<
  Record<string, readonly (readonly [string, readonly Sign[]])[]>
> = {
  jupiter: [
    ["Domicile", ["sagittarius", "pisces"]],
    ["Exaltation", ["cancer"]],
    ["Detriment", ["gemini", "virgo"]],
    ["Fall", ["capricorn"]],
  ],
  mars: [
    ["Domicile", ["aries", "scorpio"]],
    ["Exaltation", ["capricorn"]],
    ["Detriment", ["libra", "taurus"]],
    ["Fall", ["cancer"]],
  ],
  mercury: [
    ["Domicile", ["gemini", "virgo"]],
    ["Exaltation", ["virgo"]],
    ["Detriment", ["sagittarius", "pisces"]],
    ["Fall", ["pisces"]],
  ],
  moon: [
    ["Domicile", ["cancer"]],
    ["Exaltation", ["taurus"]],
    ["Detriment", ["capricorn"]],
    ["Fall", ["scorpio"]],
  ],
  saturn: [
    ["Domicile", ["capricorn", "aquarius"]],
    ["Exaltation", ["libra"]],
    ["Detriment", ["cancer", "leo"]],
    ["Fall", ["aries"]],
  ],
  sun: [
    ["Domicile", ["leo"]],
    ["Exaltation", ["aries"]],
    ["Detriment", ["aquarius"]],
    ["Fall", ["libra"]],
  ],
  venus: [
    ["Domicile", ["taurus", "libra"]],
    ["Exaltation", ["pisces"]],
    ["Detriment", ["scorpio", "aries"]],
    ["Fall", ["virgo"]],
  ],
};

/** Which of tradition's two fortunes a planet is, so it also sits under that group. */
export const FORTUNE_BY_PLANET: Readonly<Partial<Record<Body, string>>> = {
  jupiter: "Benefic",
  mars: "Malefic",
  saturn: "Malefic",
  venus: "Benefic",
};

/** Synodic stage each Mercury, Venus, or Mars phase marks. */
export const SYNODIC_STAGE_BY_PHASE: Readonly<Record<string, string>> = {
  "eastern brightest": "Brightest",
  "eastern elongation": "Elongation",
  "evening closing": "Closing",
  "evening rise": "Rise and set",
  "evening set": "Rise and set",
  "evening visibility": "Visibility",
  "evening widening": "Widening",
  "morning closing": "Closing",
  "morning rise": "Rise and set",
  "morning set": "Rise and set",
  "morning visibility": "Visibility",
  "morning widening": "Widening",
  opposition: "Opposition",
  "western brightest": "Brightest",
  "western elongation": "Elongation",
};

/** The subgroups of Body / Asteroid, in rank order. */
export const ASTEROID_SUBGROUPS: readonly AsteroidSubgroup[] = [
  "Main Belt",
  "Centaur",
  "Trans-Neptunian",
];

/** Where each minor planet sits beneath Body / Asteroid: its orbital group. */
export const ASTEROID_SUBGROUP_BY_ASTEROID: Record<
  Exclude<Asteroid, "lilith">,
  AsteroidSubgroup
> = {
  astraea: "Main Belt",
  ceres: "Main Belt",
  chiron: "Centaur",
  eris: "Trans-Neptunian",
  gonggong: "Trans-Neptunian",
  haumea: "Trans-Neptunian",
  hebe: "Main Belt",
  hygiea: "Main Belt",
  ixion: "Trans-Neptunian",
  juno: "Main Belt",
  makemake: "Trans-Neptunian",
  nessus: "Centaur",
  orcus: "Trans-Neptunian",
  pallas: "Main Belt",
  pholus: "Centaur",
  quaoar: "Trans-Neptunian",
  sedna: "Trans-Neptunian",
  typhon: "Centaur",
  vesta: "Main Belt",
};

/** The subgroups of Body / Point, in rank order. */
export const POINT_SUBGROUPS: readonly PointSubgroup[] = [
  "Lunar",
  "Solar Apsis",
  "Planetary Node",
  "Planetary Apsis",
  "Planetary Focus",
  "Deep Sky",
];

/** The icon slug and note of each subgroup of Body / Point. */
export const POINT_SUBGROUP_METADATA: Record<
  PointSubgroup,
  readonly [icon: string, note: string]
> = {
  "Deep Sky": ["sparkles", "Fixed places in the deep sky, precessed to date."],
  Lunar: [
    "moon-star",
    "Points of the Moon's orbit, mean, true and osculating.",
  ],
  "Planetary Apsis": [
    "orbit",
    "Where each planet comes nearest the Sun and lies farthest from it.",
  ],
  "Planetary Focus": ["focus", "The empty focus of each planet's orbit."],
  "Planetary Node": [
    "waypoints",
    "Where each planet's orbit crosses the ecliptic.",
  ],
  "Solar Apsis": [
    "sun",
    "Where the Earth comes nearest the Sun and lies farthest.",
  ],
};

/** Where each point sits beneath Body / Point: its subgroup, in rank order. */
export const POINT_SUBGROUP_BY_POINT: Record<
  "lilith" | CalculatedPoint,
  PointSubgroup
> = {
  "earth aphelion": "Solar Apsis",
  "earth perihelion": "Solar Apsis",
  "interpolated lunar apogee": "Lunar",
  "interpolated lunar perigee": "Lunar",
  lilith: "Lunar",
  "lunar apogee": "Lunar",
  "lunar perigee": "Lunar",
  "mean lunar node": "Lunar",
  "north lunar node": "Lunar",
  "south lunar node": "Lunar",
  ...typedRecord(
    orbitalPoints.map(
      ({ kind, name }) => [name, SUBGROUP_BY_ORBITAL_POINT_KIND[kind]] as const,
    ),
  ),
  ...typedRecord(
    typedObjectKeys(symbolByDeepSkyPoint).map(
      (point): readonly [DeepSkyPoint, PointSubgroup] => [point, "Deep Sky"],
    ),
  ),
};

/** Where each body sits beneath Body: its class, and a planet's kind. */
export const BODY_CLASS_BY_BODY: Record<Body, readonly string[]> = {
  ...typedRecord(
    typedObjectKeys(POINT_SUBGROUP_BY_POINT).map(
      (point) => [point, ["Point"]] as const,
    ),
  ),
  astraea: ["Asteroid"],
  ceres: ["Asteroid"],
  chiron: ["Asteroid"],
  eris: ["Asteroid"],
  gonggong: ["Asteroid"],
  haumea: ["Asteroid"],
  hebe: ["Asteroid"],
  hygiea: ["Asteroid"],
  ixion: ["Asteroid"],
  juno: ["Asteroid"],
  jupiter: ["Planet", "Inner", "Social"],
  makemake: ["Asteroid"],
  mars: ["Planet", "Inner", "Personal"],
  mercury: ["Planet", "Inner", "Personal"],
  moon: ["Luminary"],
  neptune: ["Planet", "Outer"],
  nessus: ["Asteroid"],
  orcus: ["Asteroid"],
  pallas: ["Asteroid"],
  pholus: ["Asteroid"],
  pluto: ["Planet", "Outer"],
  quaoar: ["Asteroid"],
  saturn: ["Planet", "Inner", "Social"],
  sedna: ["Asteroid"],
  sun: ["Luminary"],
  typhon: ["Asteroid"],
  uranus: ["Planet", "Outer"],
  venus: ["Planet", "Inner", "Personal"],
  vesta: ["Asteroid"],
};

/**
 * The nature (hard, soft or neutral) and harmonic of each simple aspect.
 */
export const NATURE_AND_HARMONIC_BY_ASPECT: Record<
  Aspect,
  readonly [string, number]
> = {
  biquintile: ["Soft", 5],
  conjunct: ["Neutral", 1],
  decile: ["Soft", 10],
  novile: ["Soft", 9],
  opposite: ["Hard", 2],
  quincunx: ["Neutral", 12],
  quintile: ["Soft", 5],
  semisextile: ["Soft", 12],
  semisquare: ["Hard", 8],
  septile: ["Neutral", 7],
  sesquiquadrate: ["Hard", 8],
  sextile: ["Soft", 6],
  square: ["Hard", 4],
  tredecile: ["Soft", 10],
  trine: ["Soft", 3],
  undecile: ["Neutral", 11],
};

/** Nature and harmonic of each compound pattern, from its aspects. */
export const NATURE_AND_HARMONIC_BY_PATTERN: Readonly<
  Record<string, readonly [string, number]>
> = {
  "Grand Cross": ["Hard", 4],
  "Grand Trine": ["Soft", 3],
  Hexagram: ["Soft", 6],
  Kite: ["Soft", 6],
  Pentagram: ["Soft", 5],
  Stellium: ["Neutral", 1],
  "T Square": ["Hard", 4],
  Yod: ["Neutral", 12],
};

/**
 * Duration units, shortest first, with the minutes that reach each.
 */
export const DURATION_UNITS: readonly (readonly [
  name: string,
  minimumMinutes: number,
])[] = [
  ["Minutes", 1],
  ["Hours", MINUTES_PER_HOUR],
  ["Days", MINUTES_PER_DAY],
  ["Weeks", 7 * MINUTES_PER_DAY],
  ["Months", 30 * MINUTES_PER_DAY],
  ["Years", MINUTES_PER_YEAR],
  ["Decades", 10 * MINUTES_PER_YEAR],
  ["Centuries", 100 * MINUTES_PER_YEAR],
];
