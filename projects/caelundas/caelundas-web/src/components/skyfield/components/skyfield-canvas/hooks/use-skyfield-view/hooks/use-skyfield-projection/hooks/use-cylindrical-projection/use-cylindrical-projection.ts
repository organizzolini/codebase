import { DEFAULT_OBSERVER } from "../../../../../../../../hooks/use-skyfield/skyfield.constants";
import { RADIANS_PER_DEGREE } from "../../../../../../skyfield-canvas.constants";
import {
  MERCATOR_OUTER_DEGREES,
  REFERENCE_SPAN,
  RIM_TOLERANCE,
} from "../../../../skyfield-projection.constants";

import type { SkyfieldCameraPose } from "../../../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
  SkyfieldMapEdge,
  SkyPoint,
  Viewport,
} from "../../../../use-skyfield-view.types";
import type { SkyfieldMapSettings } from "../../use-skyfield-projection.types";
import type {
  CylindricalBackdropSettings,
  UseCylindricalProjectionResult,
} from "./use-cylindrical-projection.types";

// 🧩 Hook

/**
 * Gives the cylindrical projections between the sky and the screen: seen from inside with north up, so right ascension grows to the left.
 */
export function useCylindricalProjection(): UseCylindricalProjectionResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    computeCylindricalBackdrop,
    computeCylindricalView,
    computeRectangle,
    measureRadian,
    projectOntoCylinder,
    unprojectFromCylinder,
  };
}

// 🔏 Private Functions

/** The backdrop: its band of declinations spans the window's height, or its whole width if that is wider. */
function computeCylindricalBackdrop(
  settings: CylindricalBackdropSettings,
  viewport: Viewport,
): SkyfieldFrame {
  const outer = readOuterDegrees(settings.projection);
  const bottom = Math.max(
    -outer,
    Math.min(outer - 1, settings.bottomAltitudeDegrees),
  );
  const top = Math.min(
    outer,
    bottom + Math.min(90, Math.max(2, settings.verticalFieldOfViewDegrees)),
  );
  const frame = {
    center: { x: viewport.width / 2, y: viewport.height / 2 },
    centerDeclinationDegrees: 0,
    origin: { x: viewport.width / 2, y: 0 },
    outerPolarDegrees: 180,
    pole: settings.pole,
    projection: settings.projection,
    rotationDegrees: -settings.siderealDegrees,
    // One pixel a radian, to measure the map by.
    scale: 2,
    standardParallelDegrees: settings.standardParallelDegrees,
    viewport,
    zoom: 1,
  };
  const bottomHeight = toHeight(
    settings.projection,
    bottom * RADIANS_PER_DEGREE,
  );
  const topHeight = toHeight(settings.projection, top * RADIANS_PER_DEGREE);
  const pixelsPerRadian = Math.max(
    viewport.height / (topHeight - bottomHeight),
    viewport.width / (2 * Math.PI * measureRadian(frame)),
  );

  return {
    ...frame,
    origin: {
      x: frame.origin.x,
      y: viewport.height + pixelsPerRadian * bottomHeight,
    },
    scale: 2 * pixelsPerRadian,
  };
}

/** The camera's view, its altitude the declination in the middle of the window. */
function computeCylindricalView(
  camera: Readonly<SkyfieldCameraPose>,
  viewport: Viewport,
  settings: SkyfieldMapSettings,
): SkyfieldFrame {
  const center = { x: viewport.width / 2, y: viewport.height / 2 };

  return {
    center,
    centerDeclinationDegrees: camera.altitudeDegrees,
    origin: center,
    outerPolarDegrees: 180,
    pole: settings.pole,
    projection: settings.projection,
    rotationDegrees: -(
      settings.siderealDegrees +
      (camera.longitudeDegrees - DEFAULT_OBSERVER.longitudeDegrees)
    ),
    scale: (camera.zoom * viewport.height) / REFERENCE_SPAN,
    standardParallelDegrees: settings.standardParallelDegrees,
    viewport,
    zoom: camera.zoom,
  };
}

/** The rectangle the map fills. */
function computeRectangle(frame: SkyfieldFrame): SkyfieldMapEdge {
  const outer = readOuterDegrees(frame.projection) * RADIANS_PER_DEGREE;

  return {
    halfHeight: (frame.scale / 2) * toHeight(frame.projection, outer),
    halfWidth: Math.PI * measureRadian(frame),
    isRectangle: true,
  };
}

/** Pixels a radian along the center line takes, which the standard parallel narrows on an even grid alone. */
function measureRadian({
  projection,
  scale,
  standardParallelDegrees,
}: SkyfieldFrame): number {
  return projection === "mercator"
    ? scale / 2
    : (scale / 2) * Math.cos(standardParallelDegrees * RADIANS_PER_DEGREE);
}

/** Each hour and degree pair's x and y; NaN where not drawn. */
function projectOntoCylinder(
  frame: SkyfieldFrame,
  coordinates: Float64Array,
): Float64Array {
  const { origin, projection, scale } = frame;
  const outer = readOuterDegrees(projection) * RADIANS_PER_DEGREE;
  const radian = measureRadian(frame);
  // Placed where they were turned: this runs for every star of every frame.
  const points = turnToCenter(frame, coordinates);

  for (let index = 0; index < points.length; index += 2) {
    const latitude = Number(points[index + 1]);
    const isDrawn = Math.abs(latitude) <= outer;

    points[index] = isDrawn
      ? origin.x - radian * Number(points[index])
      : Number.NaN;
    points[index + 1] = isDrawn
      ? origin.y - (scale / 2) * toHeight(projection, latitude)
      : Number.NaN;
  }

  return points;
}

/** How far from its center line a map is drawn. */
function readOuterDegrees(projection: SkyfieldFrame["projection"]): number {
  return projection === "mercator" ? MERCATOR_OUTER_DEGREES : 90;
}

/** A latitude's height above the center line, in radians of it. */
function toHeight(
  projection: SkyfieldFrame["projection"],
  latitude: number,
): number {
  return projection === "mercator" ? Math.asinh(Math.tan(latitude)) : latitude;
}

/** Each hour and degree pair's longitude and latitude about the map's middle, in radians. */
function turnToCenter(
  { centerDeclinationDegrees, rotationDegrees }: SkyfieldFrame,
  coordinates: Float64Array,
): Float64Array {
  const center = centerDeclinationDegrees * RADIANS_PER_DEGREE;
  const centerCosine = Math.cos(center);
  const centerSine = Math.sin(center);
  const places = new Float64Array(coordinates.length);

  for (let index = 0; index < coordinates.length; index += 2) {
    // From the meridian in the middle, 180° minus the turn; in (-180, 180].
    const turn = Number(coordinates[index]) * 15 + rotationDegrees - 180;
    const longitude =
      (turn - 360 * Math.ceil((turn - 180) / 360)) * RADIANS_PER_DEGREE;
    const latitude = Number(coordinates[index + 1]) * RADIANS_PER_DEGREE;

    places[index] = longitude;
    places[index + 1] = latitude;

    // Unturned on the equator, so the sky's own turn only slides the map.
    if (centerDeclinationDegrees !== 0) {
      const forward = Math.cos(latitude) * Math.cos(longitude);
      const north = Math.sin(latitude);

      places[index] = Math.atan2(
        Math.cos(latitude) * Math.sin(longitude),
        forward * centerCosine + north * centerSine,
      );
      places[index + 1] = Math.asin(
        Math.max(-1, Math.min(1, north * centerCosine - forward * centerSine)),
      );
    }
  }

  return places;
}

/** The point of the sky drawn at a place on the screen, if any. */
function unprojectFromCylinder(
  frame: SkyfieldFrame,
  point: ScreenPoint,
): SkyPoint | undefined {
  const { halfHeight, halfWidth } = computeRectangle(frame);
  const x = frame.origin.x - point.x;
  const y = frame.origin.y - point.y;

  if (
    Math.abs(x) > halfWidth * (1 + RIM_TOLERANCE) ||
    Math.abs(y) > halfHeight * (1 + RIM_TOLERANCE)
  ) {
    return undefined;
  }

  const longitude = (x / halfWidth) * Math.PI;
  const height = (2 * y) / frame.scale;
  const latitude =
    frame.projection === "mercator" ? Math.atan(Math.sinh(height)) : height;
  const center = frame.centerDeclinationDegrees * RADIANS_PER_DEGREE;
  const forward = Math.cos(latitude) * Math.cos(longitude);
  const north = Math.sin(latitude);
  const declination = Math.asin(
    Math.max(
      -1,
      Math.min(1, north * Math.cos(center) + forward * Math.sin(center)),
    ),
  );
  const ascension = Math.atan2(
    Math.cos(latitude) * Math.sin(longitude),
    forward * Math.cos(center) - north * Math.sin(center),
  );
  const degrees = ascension / RADIANS_PER_DEGREE + 180 - frame.rotationDegrees;

  return [(((degrees / 15) % 24) + 24) % 24, declination / RADIANS_PER_DEGREE];
}
