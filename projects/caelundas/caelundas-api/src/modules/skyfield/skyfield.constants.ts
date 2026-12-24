import type { ColorSegment, ZodiacSignDefinition } from "./skyfield.types";

// 🔐 Private Constants

// 🔑 Public Constants

export const DEGREES_PER_HOUR = 15;

export const RADIANS_PER_DEGREE = Math.PI / 180;

export const MILLISECONDS_PER_DAY = 86_400_000;

/** The Julian day of the Unix epoch. */
export const UNIX_EPOCH_JULIAN_DAY = 2_440_587.5;

/** Built skies cached before evicting the least recently used. */
export const SKYFIELD_CACHE_SIZE = 64;

/** Milliseconds a time snaps down to; a quarter degree of turn. */
export const MILLISECONDS_PER_MINUTE = 60_000;

/** Earth's axial tilt at J2000: the ecliptic against the equator. */
export const OBLIQUITY_DEGREES = 23.44;

/** Step between sampled points; under 1°, to leave room for rounding. */
export const SKY_STEP_DEGREES = 0.99;

/** Border step: a diagonal edge moves up to √2 further. */
export const SKY_BOUNDARY_STEP_DEGREES = 0.7;

/** Twelve tropical zodiac signs spaced every 30 degrees along the ecliptic. */
export const ZODIAC_SIGNS: readonly ZodiacSignDefinition[] = [
  { name: "Aries", slug: "aries", startLongitude: 0 },
  { name: "Taurus", slug: "taurus", startLongitude: 30 },
  { name: "Gemini", slug: "gemini", startLongitude: 60 },
  { name: "Cancer", slug: "cancer", startLongitude: 90 },
  { name: "Leo", slug: "leo", startLongitude: 120 },
  { name: "Virgo", slug: "virgo", startLongitude: 150 },
  { name: "Libra", slug: "libra", startLongitude: 180 },
  { name: "Scorpio", slug: "scorpio", startLongitude: 210 },
  { name: "Sagittarius", slug: "sagittarius", startLongitude: 240 },
  { name: "Capricorn", slug: "capricorn", startLongitude: 270 },
  { name: "Aquarius", slug: "aquarius", startLongitude: 300 },
  { name: "Pisces", slug: "pisces", startLongitude: 330 },
];

/** Orange end of the color ramp; the fallback for unplaced indexes. */
export const LAST_COLOR_SEGMENT: ColorSegment = {
  from: 1.5,
  fromColor: [255, 184, 119],
  to: 2,
  toColor: [255, 154, 85],
};

/** B−V color index to display color, a blackbody ramp. */
export const COLOR_SEGMENTS: readonly ColorSegment[] = [
  { from: -0.4, fromColor: [155, 176, 255], to: 0, toColor: [202, 215, 255] },
  { from: 0, fromColor: [202, 215, 255], to: 0.4, toColor: [248, 247, 255] },
  { from: 0.4, fromColor: [248, 247, 255], to: 0.7, toColor: [255, 244, 234] },
  { from: 0.7, fromColor: [255, 244, 234], to: 1, toColor: [255, 217, 176] },
  { from: 1, fromColor: [255, 217, 176], to: 1.5, toColor: [255, 184, 119] },
  LAST_COLOR_SEGMENT,
];

export const COLOR_INDEX_LOWEST = -0.4;

export const COLOR_INDEX_HIGHEST = 2;
