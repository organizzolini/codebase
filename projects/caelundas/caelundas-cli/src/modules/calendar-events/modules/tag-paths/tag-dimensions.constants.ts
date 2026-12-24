// 🔐 Private Constants

import { z } from "zod";

import { MINUTES_PER_DAY } from "../../../../caelundas-cli.constants";
import {
  calculatedPoints,
  deepSkyPoints,
  namedCalculatedPoints,
  orbitalPointNames,
  orbitalPoints,
} from "../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";

import type {
  Asteroid,
  Body,
  CalculatedPoint,
  OrbitalPointKind,
  Sign,
} from "../../../ephemeris/ephemeris.types";
import type {
  Aspect,
  DeclinationAspect,
} from "../../../perfective/modules/aspects/aspects.types";
import type {
  AsteroidSubgroup,
  PointSubgroup,
  TagElement,
} from "../tags/tags.types";

/** The subgroup of each kind of planetary orbital point. */
const SUBGROUP_BY_ORBITAL_POINT_KIND: Record<OrbitalPointKind, PointSubgroup> =
  {
    aphelion: "Planetary Apsis",
    "empty focus": "Planetary Focus",
    "north node": "Planetary Node",
    perihelion: "Planetary Apsis",
    "south node": "Planetary Node",
  };

const MINUTES_PER_HOUR = 60;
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

/** Signs each planet is dignified or debilitated in, strongest first; the outer three by modern rulership, their exaltations being disputed. */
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
  neptune: [
    ["Domicile", ["pisces"]],
    ["Detriment", ["virgo"]],
  ],
  pluto: [
    ["Domicile", ["scorpio"]],
    ["Detriment", ["taurus"]],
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
  uranus: [
    ["Domicile", ["aquarius"]],
    ["Detriment", ["leo"]],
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
  "inferior conjunction": "Conjunction",
  "morning closing": "Closing",
  "morning rise": "Rise and set",
  "morning set": "Rise and set",
  "morning visibility": "Visibility",
  "morning widening": "Widening",
  "solar conjunction": "Conjunction",
  "solar opposition": "Opposition",
  "superior conjunction": "Conjunction",
  "western brightest": "Brightest",
  "western elongation": "Elongation",
};

/** The subgroups of `body_asteroid`, in rank order. */
export const ASTEROID_SUBGROUPS: readonly AsteroidSubgroup[] = [
  "Main Belt",
  "Centaur",
  "Trans-Neptunian",
];

/**
 * Where each minor planet sits beneath `body_asteroid`, and its rank there:
 * the classical four, then discovery year.
 */
export const ASTEROID_PLACEMENT: Record<
  Exclude<Asteroid, "lilith">,
  { rank: number; subgroup: AsteroidSubgroup }
> = {
  astraea: { rank: 4, subgroup: "Main Belt" },
  ceres: { rank: 0, subgroup: "Main Belt" },
  chiron: { rank: 7, subgroup: "Centaur" },
  eris: { rank: 16, subgroup: "Trans-Neptunian" },
  gonggong: { rank: 18, subgroup: "Trans-Neptunian" },
  haumea: { rank: 15, subgroup: "Trans-Neptunian" },
  hebe: { rank: 5, subgroup: "Main Belt" },
  hygiea: { rank: 6, subgroup: "Main Belt" },
  ixion: { rank: 11, subgroup: "Trans-Neptunian" },
  juno: { rank: 2, subgroup: "Main Belt" },
  makemake: { rank: 17, subgroup: "Trans-Neptunian" },
  nessus: { rank: 9, subgroup: "Centaur" },
  orcus: { rank: 14, subgroup: "Trans-Neptunian" },
  pallas: { rank: 1, subgroup: "Main Belt" },
  pholus: { rank: 8, subgroup: "Centaur" },
  quaoar: { rank: 12, subgroup: "Trans-Neptunian" },
  sedna: { rank: 13, subgroup: "Trans-Neptunian" },
  typhon: { rank: 10, subgroup: "Centaur" },
  vesta: { rank: 3, subgroup: "Main Belt" },
};

/** The subgroups of `body_point`, in rank order. */
export const POINT_SUBGROUPS: readonly PointSubgroup[] = [
  "Lunar",
  "Solar Apsis",
  "Planetary Node",
  "Planetary Apsis",
  "Planetary Focus",
  "Deep Sky",
];

/** Where each point sits beneath `body_point`: its subgroup. */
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
  ...z
    .record(z.enum(orbitalPointNames), z.enum(POINT_SUBGROUPS))
    .parse(
      Object.fromEntries(
        orbitalPoints.map(({ kind, name }) => [
          name,
          SUBGROUP_BY_ORBITAL_POINT_KIND[kind],
        ]),
      ),
    ),
  ...z
    .record(z.enum(deepSkyPoints), z.literal("Deep Sky"))
    .parse(
      Object.fromEntries(deepSkyPoints.map((point) => [point, "Deep Sky"])),
    ),
};

/** Every point's name, in the order its subgroup ranks it. */
export const POINT_NAMES = [
  ...[...namedCalculatedPoints, "lilith" as const].toSorted(),
  ...orbitalPointNames,
  ...deepSkyPoints,
];

/** Where each body sits beneath Body: its class, and a planet's kind. */
export const BODY_CLASS_BY_BODY: Record<Body, readonly string[]> = {
  ...z
    .record(z.enum(["lilith", ...calculatedPoints]), z.array(z.string()))
    .parse(
      Object.fromEntries(
        ["lilith", ...calculatedPoints].map((point) => [point, ["Point"]]),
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

/** A parallel acts as a conjunction, a contraparallel as an opposition. */
export const NATURE_BY_DECLINATION_ASPECT: Record<DeclinationAspect, string> = {
  contraparallel: "Hard",
  parallel: "Neutral",
};

/** Nature and harmonic of each compound pattern, from its aspects. */
export const NATURE_AND_HARMONIC_BY_PATTERN: Readonly<
  Record<string, readonly [string, number]>
> = {
  Boomerang: ["Neutral", 12],
  Butterfly: ["Hard", 12],
  Cradle: ["Soft", 6],
  "Grand Cross": ["Hard", 4],
  "Grand Trine": ["Soft", 3],
  Hammer: ["Hard", 8],
  Hexagram: ["Soft", 6],
  Hourglass: ["Hard", 8],
  Kite: ["Soft", 6],
  "Mystic Rectangle": ["Soft", 6],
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
