// 🔐 Private Constants

import { z } from "zod";

import { MINUTES_PER_DAY } from "../../../../caelundas-cli.constants";

import {
  bodies,
  orbitalPoints,
  symbolByAsteroid,
  symbolByDeepSkyPoint,
} from "./symbol-ephemeris.constants";

import type { Asteroid, Body } from "../../ephemeris.types";

/**
 * The speed given to a body no bound is sound for: a full turn a minute, so no
 * search ever leaps it. Saturn's empty focus passes close by the Earth, and
 * moved 169° on 1932-06-24.
 */
export const UNBOUNDED_SPEED_DEGREES_PER_DAY = 360 * MINUTES_PER_DAY;

/** Top geocentric speeds, in degrees a day, retrograde included, of the bodies that have their own. */
const speedByNamedBody: Partial<Record<Body, number>> = {
  astraea: 2,
  ceres: 2,
  chiron: 0.5,
  // At most 0.006° a day, sampled from 1800 to 2399.
  "earth aphelion": 0.02,
  "earth perihelion": 0.02,
  hebe: 2,
  hygiea: 2,
  juno: 2,
  jupiter: 0.3,
  lilith: 0.2,
  // At most 6.3° a day, sampled from 1900 to 2100.
  "lunar apogee": 8,
  "lunar perigee": 8,
  mars: 1,
  "mean lunar node": 0.2,
  mercury: 2.5,
  moon: 15.5,
  neptune: 0.06,
  "north lunar node": 1,
  pallas: 2,
  pluto: 0.06,
  // 2ae from the Sun, some 20 AU: at most 0.056° a day from 1800 to 2399.
  "pluto empty focus": 0.1,
  saturn: 0.2,
  "saturn empty focus": UNBOUNDED_SPEED_DEGREES_PER_DAY,
  "south lunar node": 1,
  sun: 1.1,
  uranus: 0.1,
  venus: 1.5,
  vesta: 2,
};

/** Top speed of the minor planets beyond Neptune: at most 0.07° a day from 1800 to 2399. */
const TRANS_NEPTUNIAN_SPEED_DEGREES_PER_DAY = 0.1;

const speedByTransNeptunian: Partial<Record<Body, number>> = Object.fromEntries(
  [
    "eris",
    "gonggong",
    "haumea",
    "ixion",
    "makemake",
    "orcus",
    "quaoar",
    "sedna",
    "typhon",
  ].map((body) => [body, TRANS_NEPTUNIAN_SPEED_DEGREES_PER_DAY]),
);

/** Top speed of every other orbital point: at most 3.8° a day from 1900 to 2100. */
const ORBITAL_POINT_SPEED_DEGREES_PER_DAY = 5;

// 🔑 Public Constants

/** The planets whose orbital points move too slowly to leap: Jupiter to Pluto. */
export const SLOW_PLANETS: ReadonlySet<string> = new Set([
  "jupiter",
  "neptune",
  "pluto",
  "saturn",
  "uranus",
]);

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

/**
 * An outer planet's nodes, perihelion and aphelion lie as far from the Earth as
 * the planet does, so they swing no faster than it: each takes its planet's top
 * speed. Its empty focus sits 2ae from the Sun, nearer the Earth, and swings
 * far faster, so it is left out; only Pluto's keeps far and has its own.
 */
const speedByOuterOrbitalPoint: ReadonlyMap<Body, number> = new Map(
  orbitalPoints.flatMap(({ kind, name, planet }): [Body, number][] => {
    const speed = speedByNamedBody[planet];

    return SLOW_PLANETS.has(planet) &&
      kind !== "empty focus" &&
      speed !== undefined
      ? [[name, speed]]
      : [];
  }),
);

/**
 * Top speeds, in degrees a day, of the inner planets' empty foci against the
 * Sun. Each lies 2ae from the Sun (0.16, 0.01 and 0.28 AU), so it keeps near
 * the Sun and only the Earth's motion shifts it by that offset's angle.
 */
export const maximumSpeedFromSunByBody: Partial<Record<Body, number>> = {
  "mars empty focus": 0.5,
  "mercury empty focus": 0.3,
  "venus empty focus": 0.05,
};

/**
 * A speed no body of this kind passes, in degrees a day: the named ones, the
 * deep-sky points that only precess, the outer orbital points and the other
 * minor planets are slow, those past Neptune slowest; Saturn's empty focus has
 * no sound bound.
 */
export const maximumSpeedByBody: Record<Body, number> = z
  .record(z.enum(bodies), z.number())
  .parse(
    Object.fromEntries(
      bodies.map((body): [Body, number] => {
        const named = speedByNamedBody[body] ?? speedByTransNeptunian[body];
        if (named !== undefined) return [body, named];
        if (body in symbolByDeepSkyPoint) return [body, 0.001];
        const outer = speedByOuterOrbitalPoint.get(body);
        if (outer !== undefined) return [body, outer];

        return [
          body,
          body in symbolByAsteroid ? 0.5 : ORBITAL_POINT_SPEED_DEGREES_PER_DAY,
        ];
      }),
    ),
  );
