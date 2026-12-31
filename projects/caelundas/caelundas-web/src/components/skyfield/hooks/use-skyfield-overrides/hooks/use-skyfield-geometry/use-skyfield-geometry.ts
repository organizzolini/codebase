import { SKYFIELD_ALTITUDES } from "../../../use-skyfield/projection-tables.constants";
import {
  DEFAULT_OBSERVER,
  DEFAULT_OPTIONS,
  EPOCH_MILLISECONDS,
  EPOCH_SIDEREAL_DEGREES,
  MILLISECONDS_PER_MINUTE,
  OBLIQUITY_DEGREES,
  SIDEREAL_DEGREES_PER_MINUTE,
} from "../../../use-skyfield/skyfield.constants";

import type { SkyfieldParameters } from "../../../use-skyfield-parameters/use-skyfield-parameters.types";
import type { SkyfieldDrawnPose } from "../../../use-skyfield/skyfield.types";
import type { UseSkyfieldGeometryResult } from "./use-skyfield-geometry.types";

// 🧩 Hook

/**
 * Gives the angle, clamping and screen geometry the skyfield's code shares.
 */
export function useSkyfieldGeometry(): UseSkyfieldGeometryResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    clampCardPosition,
    clampNumber,
    computeSiderealDegrees,
    computeSunAscensionDegrees,
    eclipticToEquatorial,
    roundAngle,
    toPoseSearch,
    wrapLongitude,
  };
}

// 🔏 Private Functions

/** Clamps a floating hover card's top-left corner inside the current viewport. */
function clampCardPosition(
  x: number,
  y: number,
): { left: number; top: number } {
  return {
    left: Math.min(x + 14, (globalThis.innerWidth || 1280) - 310),
    top: Math.min(y + 14, (globalThis.innerHeight || 800) - 220),
  };
}

/** Clamps a number to `[minimum, maximum]`. */
function clampNumber(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

/** Local sidereal time in degrees, from the start of the minute as the API reads it. */
function computeSiderealDegrees(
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

/** The Sun's right ascension in degrees, to about a hundredth of one. */
function computeSunAscensionDegrees(timeMs: number): number {
  const days = (timeMs - EPOCH_MILLISECONDS) / (1440 * MILLISECONDS_PER_MINUTE);
  const anomaly = ((357.528 + 0.985_600_3 * days) * Math.PI) / 180;
  const longitude =
    280.46 +
    0.985_647_4 * days +
    1.915 * Math.sin(anomaly) +
    0.02 * Math.sin(2 * anomaly);

  return eclipticToEquatorial(longitude).rightAscensionHours * 15;
}

/**
 * Converts a tropical ecliptic longitude (degrees) to equatorial coordinates.
 */
function eclipticToEquatorial(longitudeDegrees: number): {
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

/** Rounds an angle to one decimal place for compact URL parameters. */
function roundAngle(value: number): number {
  const rounded = Math.round(value * 10) / 10;

  return Object.is(rounded, -0) ? 0 : rounded;
}

/** Writes a camera pose as link keys, leaving a default out. */
function toPoseSearch(
  pose: Readonly<SkyfieldDrawnPose>,
): Partial<SkyfieldParameters> {
  const altBottom = roundAngle(
    pose.altitudeDegrees - SKYFIELD_ALTITUDES[pose.projection].offset,
  );
  const lon = wrapLongitude(pose.longitudeDegrees);
  const vFov = roundAngle(
    DEFAULT_OPTIONS.verticalFieldOfViewDegrees / pose.zoom,
  );

  return {
    "skyfield.altBottom":
      altBottom === DEFAULT_OPTIONS.bottomAltitudeDegrees
        ? undefined
        : altBottom,
    "skyfield.lon": lon === DEFAULT_OBSERVER.longitudeDegrees ? undefined : lon,
    "skyfield.vFov":
      vFov === DEFAULT_OPTIONS.verticalFieldOfViewDegrees ? undefined : vFov,
  };
}

/** Wraps an observer longitude into `(-180, 180]`, rounded to one decimal place. */
function wrapLongitude(degrees: number): number {
  const wrapped = ((((degrees + 180) % 360) + 360) % 360) - 180;
  const rounded = Math.round((wrapped === -180 ? 180 : wrapped) * 10) / 10;

  return Object.is(rounded, -0) ? 0 : rounded;
}
