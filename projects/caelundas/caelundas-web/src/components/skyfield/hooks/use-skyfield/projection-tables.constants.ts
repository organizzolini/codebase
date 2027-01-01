import {
  DEFAULT_OPTIONS,
  MAXIMUM_FIELD_OF_VIEW_DEGREES,
  WHOLE_MAP_FIELD_OF_VIEW_DEGREES,
} from "./skyfield.constants";

import type {
  SkyfieldProjectionFamily,
  SkyfieldProjectionName,
} from "./skyfield.types";

// 🔐 Private Constants

const ZOOM_ONE_FIELD_OF_VIEW = DEFAULT_OPTIONS.verticalFieldOfViewDegrees;

// 🔑 Public Constants

/** A gnomonic map's farthest polar distance: at 90° its radius is endless. */
export const GNOMONIC_OUTER_DEGREES = 85;

/** The altitudes each map can center, and the one `skyfield.altBottom=0` does. */
export const SKYFIELD_ALTITUDES: Readonly<
  Record<
    SkyfieldProjectionName,
    Readonly<{ maximum: number; minimum: number; offset: number }>
  >
> = {
  azimuthalEquidistant: { maximum: 270, minimum: -90, offset: 45 },
  equirectangular: { maximum: 90, minimum: -90, offset: 0 },
  gnomonic: { maximum: 270, minimum: -90, offset: 45 },
  // An ellipse holds the whole sky, so it has no altitude to choose.
  hammer: { maximum: 0, minimum: 0, offset: 0 },
  lambertEqualArea: { maximum: 270, minimum: -90, offset: 45 },
  mercator: { maximum: 90, minimum: -90, offset: 0 },
  mollweide: { maximum: 0, minimum: 0, offset: 0 },
  orthographic: { maximum: 270, minimum: -90, offset: 45 },
  stereographic: { maximum: 270, minimum: -90, offset: 45 },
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

/** The polar maps that hold half the sky or less. */
export const SKYFIELD_HALF_MAPS: readonly SkyfieldProjectionName[] = [
  "gnomonic",
  "orthographic",
];

/** The maps centered on the pole behind a layout, as wheels. */
export const SKYFIELD_WHEELS: readonly SkyfieldProjectionName[] = [
  "azimuthalEquidistant",
  "lambertEqualArea",
];

/** Each map's maximum vertical field of view. */
export const WIDEST_FIELDS_OF_VIEW: Readonly<
  Record<SkyfieldProjectionName, number>
> = {
  // The widest of the maps about a pole, fitting phones at 0.15× zoom.
  azimuthalEquidistant: 600,
  equirectangular: WHOLE_MAP_FIELD_OF_VIEW_DEGREES,
  gnomonic: MAXIMUM_FIELD_OF_VIEW_DEGREES,
  hammer: WHOLE_MAP_FIELD_OF_VIEW_DEGREES,
  lambertEqualArea: MAXIMUM_FIELD_OF_VIEW_DEGREES,
  mercator: WHOLE_MAP_FIELD_OF_VIEW_DEGREES,
  mollweide: WHOLE_MAP_FIELD_OF_VIEW_DEGREES,
  orthographic: MAXIMUM_FIELD_OF_VIEW_DEGREES,
  stereographic: MAXIMUM_FIELD_OF_VIEW_DEGREES,
};

/** Each map's minimum zoom, at its widest field of view. */
export const MINIMUM_ZOOMS: Readonly<Record<SkyfieldProjectionName, number>> = {
  azimuthalEquidistant:
    ZOOM_ONE_FIELD_OF_VIEW / WIDEST_FIELDS_OF_VIEW.azimuthalEquidistant,
  equirectangular:
    ZOOM_ONE_FIELD_OF_VIEW / WIDEST_FIELDS_OF_VIEW.equirectangular,
  gnomonic: ZOOM_ONE_FIELD_OF_VIEW / WIDEST_FIELDS_OF_VIEW.gnomonic,
  hammer: ZOOM_ONE_FIELD_OF_VIEW / WIDEST_FIELDS_OF_VIEW.hammer,
  lambertEqualArea:
    ZOOM_ONE_FIELD_OF_VIEW / WIDEST_FIELDS_OF_VIEW.lambertEqualArea,
  mercator: ZOOM_ONE_FIELD_OF_VIEW / WIDEST_FIELDS_OF_VIEW.mercator,
  mollweide: ZOOM_ONE_FIELD_OF_VIEW / WIDEST_FIELDS_OF_VIEW.mollweide,
  orthographic: ZOOM_ONE_FIELD_OF_VIEW / WIDEST_FIELDS_OF_VIEW.orthographic,
  stereographic: ZOOM_ONE_FIELD_OF_VIEW / WIDEST_FIELDS_OF_VIEW.stereographic,
};
