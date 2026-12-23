import { PLEIADES_HIPPARCOS_NUMBERS } from "../../../../../use-skyfield-camera/use-skyfield-camera.constants";

import type { SkyfieldSkyFieldsFragment } from "../../../../../../../../../../graphql/generated/operations";

// 🔐 Private Constants

// 🔑 Public Constants

/** Stars brighter than this have a soft glow behind them. */
export const GLOW_MAGNITUDE_LIMIT = 2.8;

/** A glow's radius in star radii. */
export const GLOW_RADIUS_FACTOR = 4.2;

/** Width and height of the cached glow image. */
export const GLOW_SPRITE_PIXELS = 128;

/** The one glow image, drawn again at each bright star. */
export const GLOW_SPRITES: { glow?: HTMLCanvasElement | undefined } = {};

/** Hipparcos numbers of the highlighted stars. */
export const PLEIADES: ReadonlySet<number> = new Set(
  PLEIADES_HIPPARCOS_NUMBERS,
);

/** Reused for every point, so projecting a curve allocates no tuple. */
export const SCRATCH_POINT: [number, number] = [0, 0];

/** Each sky's stars by color, so a repaint sorts nothing. */
export const STARS_BY_COLOR = new WeakMap<
  SkyfieldSkyFieldsFragment["stars"],
  Map<string, SkyfieldSkyFieldsFragment["stars"]>
>();
