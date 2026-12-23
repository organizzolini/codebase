import type { SkyfieldSkyFieldsFragment } from "../../../../../../../../graphql/generated/operations";

// 🔐 Private Constants

// 🔑 Public Constants

/** Stars brighter than this have a soft glow behind them. */
export const GLOW_MAGNITUDE_LIMIT = 2.8;

/** A glow's radius in star radii. */
export const GLOW_RADIUS_FACTOR = 4.2;

/** Hipparcos numbers of the highlighted stars, the Pleiades. */
export const PLEIADES: ReadonlySet<number> = new Set([
  17_489, 17_499, 17_531, 17_573, 17_579, 17_608, 17_702, 17_847, 17_851,
]);

/** Highlight of a Pleiades star, see-through so overlapping ones read. */
export const PLEIADES_HIGHLIGHT_ATTRIBUTES = {
  fill: "#7dd3fc",
  "fill-opacity": "0.5",
  stroke: "#7dd3fc",
  "stroke-width": "1.5",
  "vector-effect": "non-scaling-stroke",
} as const;

/** Each sky's stars by color, so a repaint sorts nothing. */
export const STARS_BY_COLOR = new WeakMap<
  SkyfieldSkyFieldsFragment["stars"],
  ReadonlyMap<string, readonly number[]>
>();
