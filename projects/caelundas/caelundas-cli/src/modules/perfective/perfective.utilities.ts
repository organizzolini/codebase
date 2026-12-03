import {
  azimuthElevationBodies,
  bodies,
  distanceBodies,
  illuminationBodies,
} from "../caelundas/caelundas.constants";

import { detectorFamilies, familyEphemerisNeeds } from "./perfective.constants";

import type { Body } from "../caelundas/caelundas.types";
import type { EphemerisNeeds } from "../ephemeris/ephemeris.types";
import type { DetectorFamily } from "./perfective.types";

// 🌎 Public Functions

/**
 * The bodies and features a sweep of these families needs ephemerides for, in
 * the order the full lists keep. Every feature body is also a coordinate body.
 */
export function ephemerisNeedsFor(
  families: ReadonlySet<DetectorFamily>,
): EphemerisNeeds {
  const needs = detectorFamilies
    .filter((family) => families.has(family))
    .map((family) => familyEphemerisNeeds[family]);
  const azimuthElevation = azimuthElevationBodies.filter((body) =>
    needs.some((need) => need.azimuthElevation?.includes(body)),
  );
  const distance = distanceBodies.filter((body) =>
    needs.some((need) => need.distance?.includes(body)),
  );
  const illumination = illuminationBodies.filter((body) =>
    needs.some((need) => need.illumination?.includes(body)),
  );
  const wantsAllBodies = needs.some((need) => need.coordinate === "all");
  const featureBodies = new Set<Body>([
    ...azimuthElevation,
    ...distance,
    ...illumination,
  ]);

  return {
    azimuthElevationBodies: azimuthElevation,
    coordinateBodies: bodies.filter(
      (body) =>
        wantsAllBodies ||
        featureBodies.has(body) ||
        needs.some(
          (need) =>
            need.coordinate !== "all" && need.coordinate?.includes(body),
        ),
    ),
    distanceBodies: distance,
    illuminationBodies: illumination,
  };
}

// 🔏 Private Functions
