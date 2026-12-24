import {
  EPOCH_MILLISECONDS,
  EPOCH_SIDEREAL_DEGREES,
  MILLISECONDS_PER_MINUTE,
  OBLIQUITY_DEGREES,
  SIDEREAL_DEGREES_PER_MINUTE,
} from "../use-skyfield/skyfield.constants";

// 🌎 Public Functions

/** Clamps a floating hover card's top-left corner inside the current viewport. */
export function clampCardPosition(
  x: number,
  y: number,
): { left: number; top: number } {
  return {
    left: Math.min(x + 14, (globalThis.innerWidth || 1280) - 310),
    top: Math.min(y + 14, (globalThis.innerHeight || 800) - 220),
  };
}

/** Clamps a number to `[minimum, maximum]`. */
export function clampNumber(
  value: number,
  minimum: number,
  maximum: number,
): number {
  return Math.min(maximum, Math.max(minimum, value));
}

/** Local sidereal time in degrees, from the start of the minute as the API reads it. */
export function computeSiderealDegrees(
  timeMs: number,
  longitudeDegrees: number,
): number {
  const minutes = Math.floor(
    (timeMs - EPOCH_MILLISECONDS) / MILLISECONDS_PER_MINUTE,
  );
  const degrees =
    EPOCH_SIDEREAL_DEGREES +
    SIDEREAL_DEGREES_PER_MINUTE * minutes +
    longitudeDegrees;

  return ((degrees % 360) + 360) % 360;
}

/**
 * Converts a tropical ecliptic longitude (degrees) to equatorial coordinates.
 */
export function eclipticToEquatorial(longitudeDegrees: number): {
  declinationDegrees: number;
  rightAscensionHours: number;
} {
  const radians = Math.PI / 180;
  const longitude = longitudeDegrees * radians;
  const obliquity = OBLIQUITY_DEGREES * radians;
  const rightAscensionRadians = Math.atan2(
    Math.cos(obliquity) * Math.sin(longitude),
    Math.cos(longitude),
  );
  const declinationRadians = Math.asin(
    Math.sin(obliquity) * Math.sin(longitude),
  );

  return {
    declinationDegrees: declinationRadians / radians,
    rightAscensionHours:
      (((rightAscensionRadians / radians / 15) % 24) + 24) % 24,
  };
}

/** Returns the single menu leaf added or removed between `previous` and `next`. */
export function findToggledLeaf(
  previous: readonly string[],
  next: readonly string[],
): string | undefined {
  return (
    next.find((entry) => !previous.includes(entry)) ??
    previous.find((entry) => !next.includes(entry))
  );
}

/** Normalizes a name or tag to a lowercase ASCII underscore slug (`"Boötes"` → `"bootes"`). */
export function normalizeSlug(name: string): string {
  return name
    .normalize("NFD")
    .replaceAll(/\p{Diacritic}/gu, "")
    .trim()
    .toLowerCase()
    .replaceAll(/[\s-]+/gu, "_");
}

/** Rounds an angle to one decimal place for compact URL parameters. */
export function roundAngle(value: number): number {
  const rounded = Math.round(value * 10) / 10;

  return Object.is(rounded, -0) ? 0 : rounded;
}

/** Wraps an observer longitude into `(-180, 180]`, rounded to one decimal place. */
export function wrapLongitude(degrees: number): number {
  const wrapped = ((((degrees + 180) % 360) + 360) % 360) - 180;
  const rounded = Math.round((wrapped === -180 ? 180 : wrapped) * 10) / 10;

  return Object.is(rounded, -0) ? 0 : rounded;
}

// 🔏 Private Functions
