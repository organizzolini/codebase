import type { SkyfieldProjectionName } from "../../../../../../../../hooks/use-skyfield/skyfield.types";
import type { BackdropFit } from "./use-skyfield-backdrop.types";

// 🔐 Private Constants

/** Radians of sky a cylinder shows above its middle at least. */
const CYLINDER_REACH = Math.PI / 3;

/** The least part of the window's height an ellipse takes up. */
const ELLIPSE_LEAST = 0.45;

/** The part of the window's width or height an ellipse takes up. */
const ELLIPSE_PART = 0.94;

/** The globe's radius, as a part of the window's height. */
const GLOBE_PART = 0.46;

/** A wheel's ecliptic radius, as a part of the window's smaller side. */
const WHEEL_PART = 0.38;

/** Half the sky's height through the gnomonic window, in radians. */
const WINDOW_REACH = (37.5 * Math.PI) / 180;

/** A cylinder's scale; zooming out stops where it just covers the window. */
const fitCylinder = (scale: number, least: number, zoom: number): number =>
  Math.max(least, Math.max(scale, least) * zoom);

/** The scale of an ellipse, 2√2 by √2 radians of it. */
const fitEllipse = ({ height, width, zoom }: Readonly<BackdropFit>): number =>
  Math.max(ELLIPSE_PART * Math.min(width / 2, height), ELLIPSE_LEAST * height) *
  Math.SQRT1_2 *
  zoom;

// 🔑 Public Constants

/** Each tilted map's scale; a cylinder always covers the window. */
export const BACKDROP_SCALES: Readonly<
  Record<
    Exclude<SkyfieldProjectionName, "stereographic">,
    (fit: Readonly<BackdropFit>) => number
  >
> = {
  azimuthalEquidistant: ({ height, width, zoom }) =>
    (4 / Math.PI) * WHEEL_PART * Math.min(height, width) * zoom,
  equirectangular: ({ height, standardParallelDegrees, width, zoom }) =>
    fitCylinder(
      height / CYLINDER_REACH,
      Math.max(
        (2 * height) / Math.PI,
        width / Math.PI / Math.cos((standardParallelDegrees * Math.PI) / 180),
      ),
      zoom,
    ),
  gnomonic: ({ height, zoom }) => (height / Math.tan(WINDOW_REACH)) * zoom,
  hammer: fitEllipse,
  lambertEqualArea: ({ height, width, zoom }) =>
    Math.SQRT2 * WHEEL_PART * Math.min(height, width) * zoom,
  mercator: ({ height, width, zoom }) =>
    fitCylinder(
      height / Math.asinh(Math.tan(CYLINDER_REACH)),
      Math.max(
        height / Math.asinh(Math.tan((89 * Math.PI) / 180)),
        width / Math.PI,
      ),
      zoom,
    ),
  mollweide: fitEllipse,
  orthographic: ({ height, zoom }) => 2 * GLOBE_PART * height * zoom,
};

/** The backdrops of most of the sky, with smaller star dots. */
export const CROWDED_PROJECTIONS: readonly SkyfieldProjectionName[] = [
  "azimuthalEquidistant",
  "hammer",
  "lambertEqualArea",
  "mollweide",
];

/** The size of star dots on a crowded map. */
export const CROWDED_ZOOM = 0.7;

/** Pixels a radian of the ecliptic takes, at a scale of one. */
export const MIDDLE_RADIANS: Readonly<
  Record<Exclude<SkyfieldProjectionName, "stereographic">, number>
> = {
  azimuthalEquidistant: Math.PI / 4,
  equirectangular: 0.5,
  gnomonic: 0.5,
  hammer: 0.5,
  lambertEqualArea: Math.SQRT1_2,
  mercator: 0.5,
  mollweide: Math.SQRT2 / Math.PI,
  orthographic: 0.5,
};
