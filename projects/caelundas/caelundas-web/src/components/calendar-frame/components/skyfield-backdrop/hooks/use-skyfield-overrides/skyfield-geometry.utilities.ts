import {
  DEFAULT_OBSERVER,
  OBLIQUITY_DEGREES,
} from "../use-skyfield/skyfield.constants";

import type { SkyfieldFocusTarget } from "../use-skyfield/skyfield.types";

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

/**
 * Computes camera link parameters that center an equatorial point in the full-dome skyfield.
 */
export function computeFocusTarget(
  point: Readonly<{ declinationDegrees: number; rightAscensionHours: number }>,
  vFov: number,
  baseSiderealDegrees?: number,
): SkyfieldFocusTarget {
  const baseSidereal = baseSiderealDegrees ?? readBaseLocalSiderealDegrees();
  const rightAscensionDegrees = point.rightAscensionHours * 15;
  const rawLon =
    DEFAULT_OBSERVER.longitudeDegrees +
    (rightAscensionDegrees - 180 - baseSidereal);
  const lon = roundAngle(wrapLongitude(rawLon));
  const altBottom = roundAngle(
    clampNumber(point.declinationDegrees - 45, -90, 90),
  );

  return { altBottom, lon, vFov };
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

/** Reads the base local sidereal angle from the active full-dome SVG, or estimates it from now. */
export function readBaseLocalSiderealDegrees(): number {
  const spin =
    typeof document === "undefined"
      ? null
      : document.querySelector("[data-skyfield-spin]");
  const attribute =
    spin instanceof SVGElement
      ? (spin.dataset["skyfieldDisplayLst"] ?? spin.dataset["skyfieldLst"])
      : undefined;
  const parsed = attribute === undefined ? Number.NaN : Number(attribute);

  if (Number.isFinite(parsed)) {
    return parsed;
  }

  const days = Date.now() / 86_400_000 + 2_440_587.5 - 2_451_545;
  const greenwichSidereal = (280.460_618_37 + 360.985_647_366_29 * days) % 360;

  return (
    (((greenwichSidereal + DEFAULT_OBSERVER.longitudeDegrees) % 360) + 360) %
    360
  );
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
