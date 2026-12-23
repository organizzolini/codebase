import { PLEIADES_HIPPARCOS_NUMBERS } from "../../../../hooks/use-skyfield-camera/use-skyfield-camera.constants";

import type { SkyfieldSkyFieldsFragment } from "../../../../../../../../graphql/generated/operations";

// 🔐 Private Constants

// 🔑 Public Constants

/** Stars brighter than this have a soft glow behind them. */
export const GLOW_MAGNITUDE_LIMIT = 2.8;

/** A glow's radius in star radii. */
export const GLOW_RADIUS_FACTOR = 4.2;

/** Hipparcos numbers of the highlighted stars. */
export const PLEIADES: ReadonlySet<number> = new Set(
  PLEIADES_HIPPARCOS_NUMBERS,
);

/** Each sky's stars by color, so a repaint sorts nothing. */
export const STARS_BY_COLOR = new WeakMap<
  SkyfieldSkyFieldsFragment["stars"],
  ReadonlyMap<string, readonly number[]>
>();
