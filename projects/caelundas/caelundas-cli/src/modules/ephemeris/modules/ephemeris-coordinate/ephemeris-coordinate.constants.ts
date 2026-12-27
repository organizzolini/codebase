// 🔐 Private Constants

import type { DeepSkyPoint, DeepSkyPosition } from "../../ephemeris.types";

/** Hours, minutes and seconds of right ascension as degrees (15° an hour). */
const hoursToDegrees = (
  hours: number,
  minutes: number,
  seconds: number,
): number => 15 * (hours + minutes / 60 + seconds / 3600);

/** Signed degrees, arcminutes and arcseconds as decimal degrees; the sign is the first term's. */
const sexagesimal = (whole: number, minutes: number, seconds: number): number =>
  Math.sign(whole) * (Math.abs(whole) + minutes / 60 + seconds / 3600);

// 🔑 Public Constants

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

/** Orbits remembered at once: about a day's minutes for every planet. */
export const ORBIT_CACHE_LIMIT = 20_000;

/** Single readings remembered at once: what the searches of one window make, in some 50 MB. */
export const COORDINATES_CACHE_LIMIT = 300_000;
