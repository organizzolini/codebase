// 🔐 Private Constants

import { minorPlanets } from "../ephemeris/ephemeris.constants";

import type { FamilyEphemerisNeeds } from "../ephemeris/ephemeris.types";

// 🔑 Public Constants

/** Detector families a sweep runs; naming one skips the rest. */
export const detectorFamilies = [
  "aspects",
  "dailyCycles",
  "eclipses",
  "ingresses",
  "lunarCycle",
  "phases",
  "retrogrades",
  "solarCycle",
  "twilights",
] as const;

/**
 * What each detector family reads from a day's ephemerides, so a sweep of some
 * families computes no more. `"all"` is every body: aspects, ingresses and
 * retrogrades walk the whole list.
 */
export const familyEphemerisNeeds: Record<
  (typeof detectorFamilies)[number],
  FamilyEphemerisNeeds
> = {
  aspects: { coordinate: "all" },
  dailyCycles: { azimuthElevation: ["moon", "sun"] },
  eclipses: { azimuthElevation: ["moon", "sun"], distance: ["moon", "sun"] },
  ingresses: { coordinate: "all" },
  lunarCycle: { coordinate: ["moon", "sun"], distance: ["moon"] },
  phases: {
    coordinate: ["mars", "mercury", "sun", "venus"],
    illumination: ["mars", "mercury", "venus"],
  },
  retrogrades: { coordinate: "all" },
  solarCycle: { coordinate: ["sun"], distance: ["sun"] },
  twilights: { azimuthElevation: ["sun"] },
};

/** Eclipse event phases: start, peak, and end. */
export const eclipsePhases = ["beginning", "maximum", "ending"] as const;

/** Bodies that retrograde; Lilith, the mean apogee, never stations. */
export const retrogradeBodies = [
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
] as const;

/** Bodies tracked for sign and decan ingress events. */
export const ingressBodies = [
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
  "lilith",
  "ceres",
  "pallas",
  "juno",
  "vesta",
  ...minorPlanets,
  "north lunar node",
  "lunar apogee",
] as const;

/**
 * Margin in minutes added before/after date ranges for ephemeris queries (30).
 */
export const MARGIN_MINUTES = 30;
