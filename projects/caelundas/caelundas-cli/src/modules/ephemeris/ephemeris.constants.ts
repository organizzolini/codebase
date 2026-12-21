// 🔐 Private Constants

import { constants, set_ephe_path } from "sweph";

import {
  DOWNLOAD_COMMAND,
  EPHEMERIS_FIRST_YEAR,
  EPHEMERIS_LAST_YEAR,
} from "../ephemeris-download/ephemeris-download.constants";

import {
  bodies,
  orbitalPoints,
  symbolByDeepSkyPoint,
} from "./modules/ephemeris-constants/symbol-ephemeris.constants";
import { typedRecord } from "./modules/ephemeris-constants/symbol-keys.utilities";

import type {
  Asteroid,
  AzimuthElevationEphemerisBody,
  Body,
  CalculatedPoint,
  DeepSkyPoint,
  DeepSkyPosition,
  DistanceEphemerisBody,
  EphemerisNeeds,
  IlluminationEphemerisBody,
  OrbitalPointKind,
  OrbitalPointSource,
  Planet,
  SwissEphemerisSubject,
} from "./ephemeris.types";

// 🔑 Public Constants

/** Bodies queried for azimuth/elevation, for rise, set, and culmination. */
export const azimuthElevationBodies: AzimuthElevationEphemerisBody[] = [
  "sun",
  "moon",
];

/** Bodies queried for illumination; Moon phases use elongation instead. */
export const illuminationBodies: IlluminationEphemerisBody[] = [
  "mercury",
  "venus",
  "mars",
];

/**
 * Bodies queried for distance ephemeris.
 * Used for apsis, phase and eclipse detection.
 */
export const distanceBodies: DistanceEphemerisBody[] = [
  "sun",
  "moon",
  "mercury",
  "venus",
  "mars",
];

/** Every body, and every feature's bodies: what a sweep of all families needs. */
export const allEphemerisNeeds: EphemerisNeeds = {
  azimuthElevationBodies,
  coordinateBodies: bodies,
  distanceBodies,
  illuminationBodies,
};

/**
 * Timestamps `EphemerisService` keeps by minute: a window reads three
 * neighboring minutes for each body of each pair, so a few hundred cover a sweep.
 */
export const TIMESTAMP_CACHE_LIMIT = 512;
/** Kilometers in one astronomical unit (IAU 2012). */
export const KILOMETERS_PER_ASTRONOMICAL_UNIT = 149_597_870.7;
/** Mean radius of the Sun and Moon, in kilometers. */
export const radiusKilometersByHorizonBody: Record<
  AzimuthElevationEphemerisBody,
  number
> = {
  moon: 1737.4,
  sun: 695_700,
};
/**
 * Standard horizon refraction, 34′ as the US Naval Observatory uses it.
 */
export const HORIZON_REFRACTION_DEGREES = 34 / 60;
/** Swiss Ephemeris flag for converting ecliptic coordinates to horizontal (azimuth/elevation). */
export const ECLIPTIC_TO_HORIZONTAL_FLAG: number = constants.SE_ECL2HOR;
/**
 * Observer height above sea level, in meters; USNO ignores elevation.
 */
export const OBSERVER_ELEVATION_METERS = 0;
/** Swiss Ephemeris flag selecting the proleptic Gregorian calendar for Julian Day conversions. */
export const GREGORIAN_CALENDAR_FLAG: number = constants.SE_GREG_CAL;
/** Swiss Ephemeris flag requesting osculating (instantaneous) orbital elements for the Moon. */
export const OSCULATING_ORBITAL_ELEMENTS_FLAG: number =
  constants.SE_NODBIT_OSCU;
/** Swiss Ephemeris flags for every body: built-in files and velocity. */
export const SWISS_EPHEMERIS_FLAGS: number =
  constants.SEFLG_SWIEPH | constants.SEFLG_SPEED;
/**
 * {@link SWISS_EPHEMERIS_FLAGS} plus `SEFLG_TOPOCTR`: observer-topocentric, parallax included.
 */
export const TOPOCENTRIC_EPHEMERIS_FLAGS: number =
  SWISS_EPHEMERIS_FLAGS | constants.SEFLG_TOPOCTR;

/** Maps each planet name to its Swiss Ephemeris integer body identifier. */
export const swissEphemerisConstantByPlanet: Record<Planet, number> = {
  jupiter: constants.SE_JUPITER,
  mars: constants.SE_MARS,
  mercury: constants.SE_MERCURY,
  moon: constants.SE_MOON,
  neptune: constants.SE_NEPTUNE,
  pluto: constants.SE_PLUTO,
  saturn: constants.SE_SATURN,
  sun: constants.SE_SUN,
  uranus: constants.SE_URANUS,
  venus: constants.SE_VENUS,
};

/** The fourteen minor planets beyond the original six asteroids: Main Belt, Centaur and Trans-Neptunian. */
export const minorPlanets: readonly Asteroid[] = [
  "astraea",
  "eris",
  "gonggong",
  "haumea",
  "hebe",
  "hygiea",
  "ixion",
  "makemake",
  "nessus",
  "orcus",
  "pholus",
  "quaoar",
  "sedna",
  "typhon",
];

/** The 29 physical bodies: ten luminaries and planets, nineteen minor planets. */
export const physicalBodies: readonly Body[] = [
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
  "chiron",
  "ceres",
  "pallas",
  "juno",
  "vesta",
  ...minorPlanets,
];

/** Lilith and the lunar points that carry the compound and minor-planet tiers. */
export const coreLunarPoints: readonly Body[] = [
  "lilith",
  "north lunar node",
  "lunar apogee",
];

/** The 60 points that act: all but the mirrors of the north node and apogee. */
export const activePoints: readonly Body[] = bodies.filter(
  (body) =>
    !physicalBodies.includes(body) &&
    body !== "south lunar node" &&
    body !== "lunar perigee",
);

/** Top geocentric speeds, in degrees a day, retrograde included, of the bodies that have their own. */
const speedByNamedBody: Partial<Record<Body, number>> = {
  astraea: 2,
  ceres: 2,
  chiron: 0.5,
  "earth aphelion": 0.1,
  "earth perihelion": 0.1,
  hebe: 2,
  hygiea: 2,
  juno: 2,
  jupiter: 0.3,
  lilith: 0.2,
  mars: 1,
  "mean lunar node": 0.2,
  mercury: 2.5,
  moon: 15.5,
  neptune: 0.06,
  "north lunar node": 1,
  pallas: 2,
  pluto: 0.06,
  saturn: 0.2,
  "south lunar node": 1,
  sun: 1.1,
  uranus: 0.1,
  venus: 1.5,
  vesta: 2,
};

/**
 * An outer planet's nodes, perihelion and aphelion lie as far from the Earth as
 * the planet does, so they swing no faster than it: each takes its planet's top
 * speed. Its second focus sits 2ae from the Sun, nearer the Earth, and swings
 * far faster, so it is left out and never leaps.
 */
const speedByOuterOrbitalPoint: ReadonlyMap<Body, number> = new Map(
  orbitalPoints.flatMap(({ kind, name, planet }): [Body, number][] => {
    const speed = speedByNamedBody[planet];

    return ["jupiter", "neptune", "pluto", "saturn", "uranus"].includes(
      planet,
    ) &&
      kind !== "second focus" &&
      speed !== undefined
      ? [[name, speed]]
      : [];
  }),
);

/**
 * Top speeds, in degrees a day, of the inner planets' second foci against the
 * Sun. Each lies 2ae from the Sun (0.16, 0.01 and 0.28 AU), so it keeps near
 * the Sun and only the Earth's motion shifts it by that offset's angle.
 */
export const maximumSpeedFromSunByBody: Partial<Record<Body, number>> = {
  "mars second focus": 0.5,
  "mercury second focus": 0.3,
  "venus second focus": 0.05,
};

/** The speed given to a body with no sound slow bound, so it never leaps. */
export const UNBOUNDED_SPEED_DEGREES_PER_DAY = 40;

/** The centaurs and the minor planets beyond Neptune. */
const otherMinorPlanets: ReadonlySet<Body> = new Set(minorPlanets);

/**
 * A speed no body of this kind passes, in degrees a day: the named ones, the
 * deep-sky points that only precess, the outer orbital points and the other
 * minor planets are slow; every remaining point is given a bound it never nears.
 */
export const maximumSpeedByBody: Record<Body, number> = typedRecord(
  bodies.map((body): [Body, number] => {
    const named = speedByNamedBody[body];
    if (named !== undefined) return [body, named];
    if (body in symbolByDeepSkyPoint) return [body, 0.001];
    const outer = speedByOuterOrbitalPoint.get(body);
    if (outer !== undefined) return [body, outer];

    return [
      body,
      otherMinorPlanets.has(body) ? 0.5 : UNBOUNDED_SPEED_DEGREES_PER_DAY,
    ];
  }),
);

/** Maps each asteroid name to its Swiss Ephemeris integer body identifier. */
export const swissEphemerisConstantByAsteroid: Record<Asteroid, number> = {
  astraea: constants.SE_AST_OFFSET + 5,
  ceres: constants.SE_CERES,
  chiron: constants.SE_CHIRON,
  eris: constants.SE_AST_OFFSET + 136_199,
  gonggong: constants.SE_AST_OFFSET + 225_088,
  haumea: constants.SE_AST_OFFSET + 136_108,
  hebe: constants.SE_AST_OFFSET + 6,
  hygiea: constants.SE_AST_OFFSET + 10,
  ixion: constants.SE_AST_OFFSET + 28_978,
  juno: constants.SE_JUNO,
  lilith: constants.SE_MEAN_APOG,
  makemake: constants.SE_AST_OFFSET + 136_472,
  nessus: constants.SE_AST_OFFSET + 7066,
  orcus: constants.SE_AST_OFFSET + 90_482,
  pallas: constants.SE_PALLAS,
  pholus: constants.SE_PHOLUS,
  quaoar: constants.SE_AST_OFFSET + 50_000,
  sedna: constants.SE_AST_OFFSET + 90_377,
  typhon: constants.SE_AST_OFFSET + 42_355,
  vesta: constants.SE_VESTA,
};

/** Each lunar point `calc` reports, by its Swiss Ephemeris id. */
export const swissEphemerisConstantByCalculatedPoint: Partial<
  Record<CalculatedPoint, number>
> = {
  "interpolated lunar apogee": constants.SE_INTP_APOG,
  "interpolated lunar perigee": constants.SE_INTP_PERG,
  "lunar apogee": constants.SE_OSCU_APOG,
  "mean lunar node": constants.SE_MEAN_NODE,
  "north lunar node": constants.SE_TRUE_NODE,
  "south lunar node": constants.SE_TRUE_NODE,
};

/** Lunar points computed analytically, so the data files are not required. */
export const analyticalLunarPoints: ReadonlySet<string> =
  new Set<CalculatedPoint>([
    "interpolated lunar apogee",
    "interpolated lunar perigee",
    "mean lunar node",
  ]);

/** Which element of `nod_aps_ut`'s answer each orbital point kind reads. */
const elementByOrbitalPointKind: Record<
  OrbitalPointKind,
  OrbitalPointSource["element"]
> = {
  aphelion: "aphelion",
  "north node": "ascending",
  perihelion: "perihelion",
  "second focus": "aphelion",
  "south node": "descending",
};

/** The Earth's apsides, read geocentrically from the Sun's osculating orbit. */
const earthOrbitalPoints: Partial<Record<CalculatedPoint, OrbitalPointSource>> =
  {
    "earth aphelion": {
      element: "aphelion",
      method: OSCULATING_ORBITAL_ELEMENTS_FLAG,
      planet: constants.SE_SUN,
    },
    "earth perihelion": {
      element: "perihelion",
      method: OSCULATING_ORBITAL_ELEMENTS_FLAG,
      planet: constants.SE_SUN,
    },
  };

/** How `nod_aps_ut` reports each orbital point. */
export const orbitalPointSourceByCalculatedPoint: Partial<
  Record<CalculatedPoint, OrbitalPointSource>
> = {
  ...earthOrbitalPoints,
  ...Object.fromEntries(
    orbitalPoints.map(
      ({ kind, name, planet }): [string, OrbitalPointSource] => [
        name,
        {
          element: elementByOrbitalPointKind[kind],
          method:
            kind === "second focus"
              ? constants.SE_NODBIT_OSCU_BAR | constants.SE_NODBIT_FOPOINT
              : constants.SE_NODBIT_OSCU_BAR,
          planet: swissEphemerisConstantByPlanet[planet],
        },
      ],
    ),
  ),
};

/** The Julian Day of the J2000.0 epoch, from which precession is counted. */
export const JULIAN_DAY_J2000 = 2_451_545;

/** The mean obliquity of the ecliptic at J2000.0, in degrees. */
export const OBLIQUITY_J2000_DEGREES = 23.439_291_1;

/** Each deep-sky point's J2000 ICRS position, in degrees. */
export const deepSkyPositionByPoint: Record<DeepSkyPoint, DeepSkyPosition> = {
  "andromeda galaxy": {
    declination: sexagesimal(41, 16, 9),
    rightAscension: hoursToDegrees(0, 42, 44),
  },
  "cmb dipole apex": {
    declination: sexagesimal(-7, 13, 0),
    rightAscension: hoursToDegrees(11, 12, 0),
  },
  "crab nebula": {
    declination: sexagesimal(22, 0, 52),
    rightAscension: hoursToDegrees(5, 34, 32),
  },
  "dipole repeller": {
    declination: sexagesimal(-11, 0, 0),
    rightAscension: hoursToDegrees(22, 36, 0),
  },
  "galactic center": {
    declination: sexagesimal(-29, 0, 28.1),
    rightAscension: hoursToDegrees(17, 45, 40.04),
  },
  "galactic north pole": {
    declination: sexagesimal(27, 7, 42),
    rightAscension: hoursToDegrees(12, 51, 26),
  },
  "great attractor": {
    declination: sexagesimal(-60, 54, 0),
    rightAscension: hoursToDegrees(16, 15, 0),
  },
  "orion nebula": {
    declination: sexagesimal(-5, 23, 28),
    rightAscension: hoursToDegrees(5, 35, 17),
  },
  pleiades: {
    declination: sexagesimal(24, 7, 0),
    rightAscension: hoursToDegrees(3, 47, 24),
  },
  "shapley attractor": {
    declination: sexagesimal(-30, 0, 0),
    rightAscension: hoursToDegrees(13, 25, 0),
  },
  "solar apex": {
    declination: sexagesimal(30, 0, 0),
    rightAscension: hoursToDegrees(18, 28, 0),
  },
  "supergalactic center": {
    declination: sexagesimal(12, 23, 28),
    rightAscension: hoursToDegrees(12, 30, 49.4),
  },
};

/**
 * A Swiss Ephemeris result not from the data files. The built-in Moshier
 * ephemeris answers instead, a little less precisely, and has nothing for an
 * asteroid, so the answer is refused.
 */
export class EphemerisUnavailableError extends Error {
  constructor({ body, tool }: SwissEphemerisSubject, detail: string) {
    super(
      `${tool} for ${body} did not use the Swiss Ephemeris files. They are missing (download them with \`${DOWNLOAD_COMMAND}\`), or the date lies outside ${String(EPHEMERIS_FIRST_YEAR)} to ${String(EPHEMERIS_LAST_YEAR)}, the years they cover. ${detail.trim()}`,
    );
    this.name = EphemerisUnavailableError.name;
    this.body = body;
    this.tool = tool;
  }
  readonly body: string;
  readonly tool: string;
}

/**
 * Points the Swiss Ephemeris at its data files at startup. It only sets the
 * path; `EphemerisService.verifyFiles` checks the files exist.
 */
export function initializeSwissEphemeris(directory: string): void {
  set_ephe_path(directory);
}

// 🔏 Private Functions

/** Hours, minutes and seconds of right ascension as degrees (15° an hour). */
function hoursToDegrees(
  hours: number,
  minutes: number,
  seconds: number,
): number {
  return 15 * (hours + minutes / 60 + seconds / 3600);
}

/** Signed degrees, arcminutes and arcseconds as decimal degrees; the sign is the first term's. */
function sexagesimal(whole: number, minutes: number, seconds: number): number {
  return Math.sign(whole) * (Math.abs(whole) + minutes / 60 + seconds / 3600);
}
