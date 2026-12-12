// 🔐 Private Constants

import type { FamilyEphemerisNeeds } from "../../../ephemeris/ephemeris.types";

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
