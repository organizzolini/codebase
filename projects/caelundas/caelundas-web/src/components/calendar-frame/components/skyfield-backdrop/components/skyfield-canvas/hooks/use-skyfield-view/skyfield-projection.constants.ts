import { POLE_MARGIN_DEGREES } from "../../../../hooks/use-skyfield/skyfield.constants";

import type { SkyfieldSkyFieldsFragment } from "../../../../../../../../graphql/generated/operations";

// 🔐 Private Constants

// 🔑 Public Constants

/** Farthest polar distance elsewhere, just short of the antipode. */
export const OUTER_DEGREES = 179;

/** Farthest polar distance of the camera's view: the catalog's -45°. */
export const POLAR_VIEW_OUTER_DEGREES = 135;

/** The camera's height at zoom 1, in half-angle tangents. */
export const REFERENCE_SPAN =
  Math.tan(Math.PI / 4) - Math.tan((POLE_MARGIN_DEGREES * Math.PI) / 360);

/** Extra pixels the backdrop's star ring passes the farthest corner by. */
export const RING_MARGIN_PIXELS = 24;

/** Each sky's stars as hours and degrees, so a frame allocates none. */
export const STAR_COORDINATES = new WeakMap<
  SkyfieldSkyFieldsFragment["stars"],
  Float64Array
>();

/** Pixels around the ring in the tuning view. */
export const TUNING_MARGIN_PIXELS = 30;
