import { z } from "zod";

// ♟️ Constants

export const skySearchValueSchema = z.union([
  z.boolean(),
  z.number(),
  z.string(),
]);

/**
 * Every key of the skyfield backdrop, in the order the link lists them.
 */
export const SKYFIELD_KEYS = [
  "skyfield",
  "skyfield.altBottom",
  "skyfield.bottom",
  "skyfield.constellations",
  "skyfield.debug",
  "skyfield.ecliptic",
  "skyfield.eclipticColor",
  "skyfield.eclipticOpacity",
  "skyfield.eclipticWidth",
  "skyfield.lat",
  "skyfield.lineColor",
  "skyfield.lineOpacity",
  "skyfield.lineWidth",
  "skyfield.lon",
  "skyfield.maxMag",
  "skyfield.opacity",
  "skyfield.pixelsPerSecond",
  "skyfield.starScale",
  "skyfield.top",
  "skyfield.vFov",
] as const;
