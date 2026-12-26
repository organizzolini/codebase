// 🔐 Private Constants

import _ from "lodash";
import { z } from "zod";

import { MINUTES_PER_DAY } from "../../../../caelundas-cli.constants";
import {
  asteroids,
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
  AttributeElement,
  BodyType,
  PointSubgroup,
} from "../attributes/attributes.types";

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
export const ELEMENT_BY_SIGN: Record<Sign, AttributeElement> = {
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
export const POLARITY_BY_ELEMENT: Readonly<Record<AttributeElement, string>> = {
  Air: "Positive",
  Earth: "Negative",
  Fire: "Positive",
  Water: "Negative",
};

/** The year division and season of each annual solar cycle point. */
export const DIVISION_AND_SEASON_BY_SOLAR_CYCLE_POINT: Readonly<
  Record<string, readonly [division: string, season: string]>
> = {
  "Autumnal Equinox": ["Quarters", "Autumn"],
  Beltane: ["Eighths", "Spring"],
  "Eleventh Hexadecan": ["Hexadecans", "Autumn"],
  "Fifteenth Hexadecan": ["Hexadecans", "Winter"],
  "Fifth Hexadecan": ["Hexadecans", "Summer"],
  "First Hexadecan": ["Hexadecans", "Spring"],
  Imbolc: ["Eighths", "Winter"],
  Lammas: ["Eighths", "Summer"],
  "Ninth Hexadecan": ["Hexadecans", "Autumn"],
  Samhain: ["Eighths", "Autumn"],
  "Seventh Hexadecan": ["Hexadecans", "Summer"],
  "Summer Solstice": ["Quarters", "Summer"],
  "Third Hexadecan": ["Hexadecans", "Spring"],
  "Thirteenth Hexadecan": ["Hexadecans", "Winter"],
  "Vernal Equinox": ["Quarters", "Spring"],
  "Winter Solstice": ["Quarters", "Winter"],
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

/** The Body Polarity of a benefic or malefic planet. */
export const POLARITY_BY_PLANET: Readonly<Partial<Record<Body, string>>> = {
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
  "evening rise": "Rise and Set",
  "evening set": "Rise and Set",
  "evening visibility": "Visibility",
  "evening widening": "Widening",
  "inferior conjunction": "Conjunction",
  "morning closing": "Closing",
  "morning rise": "Rise and Set",
  "morning set": "Rise and Set",
  "morning visibility": "Visibility",
  "morning widening": "Widening",
  "solar conjunction": "Conjunction",
  "solar opposition": "Opposition",
  "superior conjunction": "Conjunction",
  "western brightest": "Brightest",
  "western elongation": "Elongation",
};

/**
 * Where each minor planet sits among the asteroids, and its rank there:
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

/** The classes of point, in rank order. */
export const POINT_SUBGROUPS: readonly PointSubgroup[] = [
  "Lunar",
  "Earth Apsis",
  "Planetary Node",
  "Planetary Apsis",
  "Planetary Focus",
  "Deep Sky",
];

/** The class of each point. */
export const POINT_SUBGROUP_BY_POINT: Record<
  "lilith" | CalculatedPoint,
  PointSubgroup
> = {
  "earth aphelion": "Earth Apsis",
  "earth perihelion": "Earth Apsis",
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

/** The type and class of every point. */
const POINT_TYPES = z
  .record(
    z.enum(["lilith", ...calculatedPoints]),
    z.tuple([z.literal("Point"), z.enum(POINT_SUBGROUPS)]),
  )
  .parse(
    Object.fromEntries(
      Object.entries(POINT_SUBGROUP_BY_POINT).map(([point, subgroup]) => [
        point,
        ["Point", subgroup],
      ]),
    ),
  );

/** The type and class of every asteroid. */
const ASTEROID_TYPES = z
  .record(
    z.enum(asteroids).exclude(["lilith"]),
    z.tuple([z.literal("Asteroid"), z.string()]),
  )
  .parse(
    Object.fromEntries(
      Object.entries(ASTEROID_PLACEMENT).map(([asteroid, { subgroup }]) => [
        asteroid,
        ["Asteroid", subgroup],
      ]),
    ),
  );

/** Each body's type and, but for a luminary, its class. */
export const BODY_TYPE_BY_BODY: Record<
  Body,
  readonly [type: BodyType, bodyClass?: string]
> = {
  ...POINT_TYPES,
  ...ASTEROID_TYPES,
  jupiter: ["Planet", "Social"],
  mars: ["Planet", "Personal"],
  mercury: ["Planet", "Personal"],
  moon: ["Luminary"],
  neptune: ["Planet", "Outer"],
  pluto: ["Planet", "Outer"],
  saturn: ["Planet", "Social"],
  sun: ["Luminary"],
  uranus: ["Planet", "Outer"],
  venus: ["Planet", "Personal"],
};

/** The section of Body that holds each body type. */
export const BODY_SECTION_BY_TYPE: Readonly<Record<BodyType, string>> = {
  Asteroid: "Asteroids",
  Luminary: "Luminaries",
  Planet: "Planets",
  Point: "Points",
};

/** The icon a body takes from its class, when not its type's. */
export const BODY_TYPE_ICON_BY_CLASS: Readonly<Record<string, string>> = {
  Outer: "telescope",
  Personal: "user",
  Social: "users",
};

/** Every body in rank order: luminaries, planets, asteroids, points. */
export const ORDERED_BODIES: readonly Body[] = [
  "sun",
  "moon",
  "mercury",
  "venus",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
  "pluto",
  ..._.sortBy(
    asteroids.filter((asteroid) => asteroid !== "lilith"),
    (asteroid) => ASTEROID_PLACEMENT[asteroid].rank,
  ),
  ...POINT_NAMES,
];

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

/** The Event Type each Event Subtype is a kind of. */
export const EVENT_TYPE_BY_SUBTYPE: Readonly<Record<string, string>> = {
  "Compound Aspect": "Aspect",
  Direction: "Planetary",
  Eclipse: "Eclipse",
  "Lunar Apsis": "Lunar",
  "Lunar Day": "Terrestrial",
  "Lunar Phase": "Lunar",
  "Sign Transit": "Sign",
  "Simple Aspect": "Aspect",
  "Solar Apsis": "Solar",
  "Solar Day": "Terrestrial",
  "Solar Year": "Solar",
  "Synodic Phase": "Planetary",
  Twilight: "Terrestrial",
};

/** The Sign Division each Sign Portion is a part of. */
export const SIGN_DIVISION_BY_PORTION: Readonly<Record<string, string>> = {
  "First Decan": "Decans",
  "First Half": "Halves",
  "Second Decan": "Decans",
  "Second Half": "Halves",
  "Third Decan": "Decans",
  Whole: "Whole Sign",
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
