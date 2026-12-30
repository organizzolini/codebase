import { POLE_MARGIN_DEGREES } from "../../../../hooks/use-skyfield/skyfield.constants";

import type {
  SkyfieldPolarProjectionName,
  SkyfieldProjectionFamily,
  SkyfieldProjectionName,
} from "../../../../hooks/use-skyfield/skyfield.types";
import type { PolarProjection } from "./use-skyfield-view.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** How much smaller than the window's fit an ellipse backdrop is. */
export const ELLIPSE_BACKDROP_MARGIN = 1.1;

/** A gnomonic map's farthest polar distance: at 90° its radius is endless. */
export const GNOMONIC_OUTER_DEGREES = 85;

/** A Mercator map's farthest latitude: at 90° it is endless. */
export const MERCATOR_OUTER_DEGREES = 89;

/** Newton's steps to a Mollweide angle: three settle it everywhere. */
export const MOLLWEIDE_STEPS = 4;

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
export const RIM_TOLERANCE = 1e-9;

/** A sky's star lists and curves as hours and degrees, read once. */
export const SKY_COORDINATES = new WeakMap<object, Float64Array>();

/** The camera altitudes each map can show, and the one `skyfield.altBottom=0` centers. */
export const SKYFIELD_ALTITUDES: Readonly<
  Record<
    SkyfieldProjectionName,
    Readonly<{ maximum: number; minimum: number; offset: number }>
  >
> = {
  azimuthalEquidistant: { maximum: 135, minimum: -45, offset: 45 },
  equirectangular: { maximum: 90, minimum: -90, offset: 0 },
  gnomonic: {
    maximum: 135,
    minimum: 90 - GNOMONIC_OUTER_DEGREES,
    offset: 45,
  },
  // An ellipse holds the whole sky, so it has no altitude to choose.
  hammer: { maximum: 0, minimum: 0, offset: 0 },
  lambertEqualArea: { maximum: 135, minimum: -45, offset: 45 },
  mercator: { maximum: 90, minimum: -90, offset: 0 },
  mollweide: { maximum: 0, minimum: 0, offset: 0 },
  orthographic: { maximum: 135, minimum: 0, offset: 45 },
  stereographic: { maximum: 135, minimum: -45, offset: 45 },
};

/** Each map's shape. */
export const SKYFIELD_PROJECTION_FAMILIES: Readonly<
  Record<SkyfieldProjectionName, SkyfieldProjectionFamily>
> = {
  azimuthalEquidistant: "polar",
  equirectangular: "cylindrical",
  gnomonic: "polar",
  hammer: "ellipse",
  lambertEqualArea: "polar",
  mercator: "cylindrical",
  mollweide: "ellipse",
  orthographic: "polar",
  stereographic: "polar",
};

/** Pixels around the ring in the tuning view. */
export const TUNING_MARGIN_PIXELS = 30;
