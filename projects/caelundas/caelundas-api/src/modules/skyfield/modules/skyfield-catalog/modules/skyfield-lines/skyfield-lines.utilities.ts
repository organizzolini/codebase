import type { SkyPoint } from "../../../../skyfield.types";

// 🌎 Public Functions

/** Rounds a sampled point, so the payload stays small. */
export function roundSkyPoint([hours, degrees]: SkyPoint): SkyPoint {
  // Adding zero turns a rounded -0 into 0.
  return [
    (Math.round(hours * 100_000) / 100_000 + 0) % 24,
    Math.round(degrees * 10_000) / 10_000 + 0,
  ];
}

// 🔏 Private Functions
