// 🔐 Private Constants

import {
  activePoints,
  coreLunarPoints,
  physicalBodies,
} from "../../../ephemeris/ephemeris.constants";
import {
  orbitalPoints,
  symbolByDeepSkyPoint,
  symbolByPlanet,
} from "../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import { typedObjectKeys } from "../../../ephemeris/modules/ephemeris-constants/symbol-keys.utilities";

import {
  symbolByMajorAspect,
  symbolByMinorAspect,
  symbolBySpecialtyAspect,
} from "./symbol-aspects.constants";

import type { Body } from "../../../ephemeris/ephemeris.types";

const PHYSICAL_BODIES: ReadonlySet<Body> = new Set(physicalBodies);

const CORE_LUNAR_POINTS: ReadonlySet<Body> = new Set(coreLunarPoints);

const PLANET_NAMES: ReadonlySet<Body> = new Set(
  typedObjectKeys(symbolByPlanet),
);

const SLOW_ORBITAL_POINT_PLANETS: ReadonlySet<string> = new Set([
  "jupiter",
  "neptune",
  "pluto",
  "saturn",
  "uranus",
]);

/** Whether the tiers pair two bodies, in either order. */
const isTrackedTier = (body1: Body, body2: Body): boolean => {
  if (PHYSICAL_BODIES.has(body1) && PHYSICAL_BODIES.has(body2)) {
    return true;
  }
  const [physical, point] = PHYSICAL_BODIES.has(body1)
    ? [body1, body2]
    : [body2, body1];

  // Neither body physical means point with point, which never aspects.
  return (
    PHYSICAL_BODIES.has(physical) &&
    (PLANET_NAMES.has(physical) || CORE_LUNAR_POINTS.has(point))
  );
};

/** Union of all supported aspect keys from the combined aspect symbol map. */
const aspectSymbols = {
  ...symbolByMajorAspect,
  ...symbolByMinorAspect,
  ...symbolBySpecialtyAspect,
} as const;

/**
 * Maps each major aspect to its exact angle in degrees.
 */
const angleByMajorAspect: Record<keyof typeof symbolByMajorAspect, number> = {
  conjunct: 0,
  opposite: 180,
  sextile: 60,
  square: 90,
  trine: 120,
};

/**
 * Maps each minor aspect to its exact angle in degrees.
 */
const angleByMinorAspect: Record<keyof typeof symbolByMinorAspect, number> = {
  quincunx: 150,
  semisextile: 30,
  semisquare: 45,
  sesquiquadrate: 135,
};

/** Exact angle in degrees of each specialty aspect. */
const angleBySpecialtyAspect: Record<
  keyof typeof symbolBySpecialtyAspect,
  number
> = {
  biquintile: 144,
  decile: 36,
  novile: 40,
  quintile: 72,
  septile: 51.428_571_428_571_43,
  tredecile: 108,
  undecile: 32.727_272_727_272_73,
};

/** Allowed orb in degrees for each major aspect. */
const orbByMajorAspect: Record<keyof typeof symbolByMajorAspect, number> = {
  conjunct: 8,
  opposite: 8,
  sextile: 4,
  square: 6,
  trine: 6,
};

/** Allowed orb in degrees for each minor aspect. */
const orbByMinorAspect: Record<keyof typeof symbolByMinorAspect, number> = {
  quincunx: 3,
  semisextile: 2,
  semisquare: 2,
  sesquiquadrate: 2,
};

/** Allowed orb in degrees for each specialty aspect. */
const orbBySpecialtyAspect: Record<
  keyof typeof symbolBySpecialtyAspect,
  number
> = {
  biquintile: 2,
  decile: 1,
  novile: 1,
  quintile: 2,
  septile: 1,
  tredecile: 1,
  undecile: 1,
};

// 🔑 Public Constants

/** Probe step, in minutes, of an aspect search with a fast body. */
export const ASPECT_SEARCH_FAST_STEP_MINUTES = 360;

/** Probe step, in minutes, when both bodies are slow. */
export const ASPECT_SEARCH_SLOW_STEP_MINUTES = 1440;

/** Degrees to shift a longitude out of every orb. */
export const CLIPPED_NEIGHBOR_OFFSETS_DEGREES = [
  20, 35, 50, 65, 80, 95, 110, 125, 140, 155, 170,
] as const;

/**
 * Bodies slow enough to probe a day at a time: the outer minor planets, the
 * mean and true north nodes, the points of Jupiter to Pluto, the Earth's
 * apsides and the deep-sky points. Inner planets' points swing with the Earth.
 */
export const SLOW_ASPECT_BODIES: ReadonlySet<Body> = new Set<Body>([
  "chiron",
  "earth aphelion",
  "earth perihelion",
  "eris",
  "gonggong",
  "haumea",
  "ixion",
  "jupiter",
  "makemake",
  "mean lunar node",
  "neptune",
  "nessus",
  "north lunar node",
  "orcus",
  "pholus",
  "pluto",
  "quaoar",
  "saturn",
  "sedna",
  "typhon",
  "uranus",
  ...orbitalPoints
    .filter(({ planet }) => SLOW_ORBITAL_POINT_PLANETS.has(planet))
    .map(({ name }) => name),
  ...typedObjectKeys(symbolByDeepSkyPoint),
]);

export const SIMPLE_ASPECT_DETECTORS_TOKEN = "SIMPLE_ASPECT_DETECTORS_TOKEN";
export const COMPOSITE_ASPECT_DETECTORS_TOKEN =
  "COMPOSITE_ASPECT_DETECTORS_TOKEN";
export const COMPOSITE_PROGRESSIVE_ASPECT_DETECTORS_TOKEN =
  "COMPOSITE_PROGRESSIVE_ASPECT_DETECTORS_TOKEN";
export const PROGRESSIVE_ASPECT_DETECTORS_TOKEN =
  "PROGRESSIVE_ASPECT_DETECTORS_TOKEN";

/** The three minutes a longitudes window samples, in time order. */
export const LONGITUDES_WINDOW_INSTANTS = [
  "previous",
  "current",
  "next",
] as const;

/** Phase word (forming, perfective, dissolving) in an aspect's description. */
export const PHASE_WORD_PATTERN = / (?:forming|perfective|dissolving)(?= |$)/u;

/**
 * Aspect lifecycle: forming, perfective at peak, then dissolving.
 */
export const aspectPhases = ["forming", "perfective", "dissolving"] as const;

/** Bodies used in aspect calculations; matches ingressBodies. */
export const aspectBodies = [...physicalBodies, ...activePoints] as const;

/** Bodies whose aspects make compound aspects: the physical and core lunar. */
export const COMPOUND_ASPECT_BODIES: readonly Body[] = [
  ...physicalBodies,
  ...coreLunarPoints,
];

/** Major aspect names: the five Ptolemaic aspects. */
export const majorAspects = typedObjectKeys(symbolByMajorAspect);

/**
 * Array of minor aspect names.
 * Includes semi-sextile, semi-square, sesquiquadrate, quincunx.
 */
export const minorAspects = typedObjectKeys(symbolByMinorAspect);

/** Specialty aspect names, harmonic divisions by 5, 7, 9. */
export const specialtyAspects = typedObjectKeys(symbolBySpecialtyAspect);

/**
 * Array of all aspect names.
 * Combines major, minor, and specialty aspects.
 */
export const aspects = typedObjectKeys(aspectSymbols);

/**
 * Complete mapping of all aspects to their exact angles in degrees.
 */
export const angleByAspect: Record<keyof typeof aspectSymbols, number> = {
  ...angleByMajorAspect,
  ...angleByMinorAspect,
  ...angleBySpecialtyAspect,
};

/** Orb tolerance in degrees for every aspect, used in detection. */
export const orbByAspect: Record<keyof typeof aspectSymbols, number> = {
  ...orbByMajorAspect,
  ...orbByMinorAspect,
  ...orbBySpecialtyAspect,
};

/**
 * The 1,063 unordered pairs that aspect: physical with physical (406),
 * luminaries and planets with each active point (600), and minor planets
 * with the core lunar points (57).
 */
export const TRACKED_ASPECT_PAIRS: readonly (readonly [Body, Body])[] =
  aspectBodies.flatMap((body1, index) =>
    aspectBodies
      .slice(index + 1)
      .filter((body2) => isTrackedTier(body1, body2))
      .map((body2): readonly [Body, Body] => [body1, body2]),
  );

/** Each body's tracked partners, for a constant-time pair lookup. */
export const TRACKED_PARTNERS_BY_BODY: ReadonlyMap<
  Body,
  ReadonlySet<Body>
> = TRACKED_ASPECT_PAIRS.reduce(
  (partners, [body1, body2]) => {
    partners.get(body1)?.add(body2);
    partners.get(body2)?.add(body1);
    return partners;
  },
  new Map<Body, Set<Body>>(
    aspectBodies.map((body): [Body, Set<Body>] => [body, new Set()]),
  ),
);
