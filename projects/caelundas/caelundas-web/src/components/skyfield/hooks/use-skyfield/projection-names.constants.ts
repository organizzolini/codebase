import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The celestial poles a sky is drawn about, the default first. */
export const SKYFIELD_POLES = ["north", "south"] as const;

/** The map projections drawn about a pole. */
export const SKYFIELD_POLAR_PROJECTION_NAMES = [
  "stereographic",
  "azimuthalEquidistant",
  "lambertEqualArea",
  "orthographic",
  "gnomonic",
] as const;

/** Every map projection, in the order menus list them. */
export const SKYFIELD_PROJECTION_NAMES = [
  ...SKYFIELD_POLAR_PROJECTION_NAMES,
  "equirectangular",
  "mercator",
  "mollweide",
  "hammer",
] as const;

export const skyfieldProjectionSchema = z.enum(SKYFIELD_PROJECTION_NAMES);
