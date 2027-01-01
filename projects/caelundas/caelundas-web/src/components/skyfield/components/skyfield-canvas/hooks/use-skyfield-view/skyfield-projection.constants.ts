import { GNOMONIC_OUTER_DEGREES } from "../../../../hooks/use-skyfield/projection-tables.constants";
import { POLE_MARGIN_DEGREES } from "../../../../hooks/use-skyfield/skyfield.constants";

import type { SkyfieldPolarProjectionName } from "../../../../hooks/use-skyfield/skyfield.types";
import type { PolarProjection } from "./use-skyfield-view.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** A Mercator map's farthest latitude: at 90° it is endless. */
export const MERCATOR_OUTER_DEGREES = 89;

/** Newton's steps to a Mollweide angle: three settle it everywhere. */
export const MOLLWEIDE_STEPS = 4;

/** Points of an outline between maps: eighths of a turn are corners. */
export const OUTLINE_POINTS = 128;

/** Farthest polar distance elsewhere, just short of the antipode. */
export const OUTER_DEGREES = 179;

/** Each polar map's radius. `Number` leaves an angle as it is. */
export const POLAR_PROJECTIONS: Readonly<
  Record<SkyfieldPolarProjectionName, PolarProjection>
> = {
  azimuthalEquidistant: {
    angleShare: 0.5,
    maximumPolarDegrees: OUTER_DEGREES,
    toAngle: Number,
    toRadius: Number,
  },
  gnomonic: {
    angleShare: 1,
    maximumPolarDegrees: GNOMONIC_OUTER_DEGREES,
    toAngle: Math.atan,
    toRadius: Math.tan,
  },
  lambertEqualArea: {
    angleShare: 0.5,
    maximumPolarDegrees: OUTER_DEGREES,
    toAngle: Math.asin,
    toRadius: Math.sin,
  },
  orthographic: {
    angleShare: 1,
    maximumPolarDegrees: 90,
    toAngle: Math.asin,
    toRadius: Math.sin,
  },
  stereographic: {
    angleShare: 0.5,
    maximumPolarDegrees: OUTER_DEGREES,
    toAngle: Math.atan,
    toRadius: Math.tan,
  },
};

/** Farthest polar distance of the camera's view, 45° past the equator. */
export const POLAR_VIEW_OUTER_DEGREES = 135;

/** The camera's height at zoom 1, in half-angle tangents. */
export const REFERENCE_SPAN =
  Math.tan(Math.PI / 4) - Math.tan((POLE_MARGIN_DEGREES * Math.PI) / 360);

/** Extra pixels the backdrop's star ring passes the farthest corner by. */
export const RING_MARGIN_PIXELS = 24;

/** The part of a map past its edge still counted on it. */
export const EDGE_TOLERANCE = 1e-9;

/** A sky's star lists and curves as hours and degrees, read once. */
export const SKY_COORDINATES = new WeakMap<object, Float64Array>();

/** Coordinates as unit vectors, worked out once. */
export const SKY_VECTORS = new WeakMap<Float64Array, Float64Array>();

/** A Hammer map's width and height at each latitude, worked out once. */
export const HAMMER_LEVELS = new WeakMap<Float64Array, Float64Array>();

/** A Mollweide map's, kept apart: a glide between the two reads both. */
export const MOLLWEIDE_LEVELS = new WeakMap<Float64Array, Float64Array>();

/** Coordinates turned onto the ecliptic, with the tilt they were turned by. */
export const TILTED_COORDINATES = new WeakMap<
  Float64Array,
  Readonly<{ tiltDegrees: number; tilted: Float64Array }>
>();

/** Pixels around the ring in the tuning view. */
export const TUNING_MARGIN_PIXELS = 30;
