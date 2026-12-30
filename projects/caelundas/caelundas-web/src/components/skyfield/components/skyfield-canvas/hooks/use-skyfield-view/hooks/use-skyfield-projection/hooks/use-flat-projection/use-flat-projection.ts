import { SKYFIELD_PROJECTION_FAMILIES } from "../../../../../../../../hooks/use-skyfield/projection-tables.constants";
import { DEFAULT_OBSERVER } from "../../../../../../../../hooks/use-skyfield/skyfield.constants";
import { RADIANS_PER_DEGREE } from "../../../../../../skyfield-canvas.constants";
import {
  EDGE_TOLERANCE,
  ELLIPSE_BACKDROP_MARGIN,
  MERCATOR_OUTER_DEGREES,
  MOLLWEIDE_STEPS,
  REFERENCE_SPAN,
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
  UseFlatProjectionResult,
} from "./use-flat-projection.types";

// 🧩 Hook

/**
 * Gives the flat maps, the cylindrical and ellipse ones: seen from inside with north up, so right ascension grows to the left.
 */
export function useFlatProjection(): UseFlatProjectionResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    computeCylindricalBackdrop,
    computeEllipseBackdrop,
    computeEllipseEdge,
    computeFlatView,
    computeRectangleEdge,
    crossesEllipseSeam,
    measureRadian,
    projectOntoCylinder,
    projectOntoEllipse,
    unprojectFromCylinder,
    unprojectFromEllipse,
  };
}

// 🔏 Private Functions

/** A cylindrical backdrop: its band of declinations spans the window's height, or its whole width if that is wider. */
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

/** An ellipse backdrop: the whole map in the window, with a margin. */
function computeEllipseBackdrop(
  settings: SkyfieldMapSettings,
  viewport: Viewport,
): SkyfieldFrame {
  const camera = {
    altitudeDegrees: 0,
    longitudeDegrees: DEFAULT_OBSERVER.longitudeDegrees,
    zoom: 1,
  };

  return {
    ...computeFlatView(camera, viewport, settings),
    scale:
      Math.min(
        viewport.width / (2 * Math.SQRT2),
        viewport.height / Math.SQRT2,
      ) / ELLIPSE_BACKDROP_MARGIN,
  };
}

/** The ellipse the map fills, 2√2 by √2 radians about its middle. */
function computeEllipseEdge({ scale }: SkyfieldFrame): SkyfieldMapEdge {
  return {
    halfHeight: scale * Math.SQRT1_2,
    halfWidth: scale * Math.SQRT2,
    isRectangle: false,
  };
}

/** The camera's view, its altitude the declination in the middle of a cylindrical map; an ellipse keeps its equator there. */
function computeFlatView(
  camera: Readonly<SkyfieldCameraPose>,
  viewport: Viewport,
  settings: SkyfieldMapSettings,
): SkyfieldFrame {
  const center = { x: viewport.width / 2, y: viewport.height / 2 };

  return {
    center,
    centerDeclinationDegrees:
      SKYFIELD_PROJECTION_FAMILIES[settings.projection] === "cylindrical"
        ? camera.altitudeDegrees
        : 0,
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
function computeRectangleEdge(frame: SkyfieldFrame): SkyfieldMapEdge {
  const outer = readOuterDegrees(frame.projection) * RADIANS_PER_DEGREE;

  return {
    halfHeight: (frame.scale / 2) * toHeight(frame.projection, outer),
    halfWidth: Math.PI * measureRadian(frame),
    isRectangle: true,
  };
}

/** Whether two places are more than half the map apart, each measured across the map at its own height. */
function crossesEllipseSeam(
  frame: SkyfieldFrame,
  from: ScreenPoint,
  to: ScreenPoint,
): boolean {
  return Math.abs(measureSide(frame, from) - measureSide(frame, to)) > 1;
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

/** How far toward the edge at its height a place is, from -1 to 1; a pole is on neither side. */
function measureSide(
  { origin, scale }: SkyfieldFrame,
  { x, y }: ScreenPoint,
): number {
  const rise = (y - origin.y) / (scale * Math.SQRT1_2);
  const halfWidth = scale * Math.SQRT2 * Math.sqrt(Math.max(0, 1 - rise ** 2));

  return halfWidth < 1 ? 0 : (x - origin.x) / halfWidth;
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

/** Each hour and degree pair's x and y. */
function projectOntoEllipse(
  { origin, projection, rotationDegrees, scale }: SkyfieldFrame,
  coordinates: Float64Array,
): Float64Array {
  // Half the farthest place across, and the farthest up.
  const reach = scale * Math.SQRT1_2;
  // The equator stays in the middle, even as a glide arrives from off it.
  const points = turnToCenter(
    { centerDeclinationDegrees: 0, rotationDegrees },
    coordinates,
  );

  for (let index = 0; index < points.length; index += 2) {
    const longitude = Number(points[index]);
    const latitude = Number(points[index + 1]);

    if (projection === "mollweide") {
      const gap = solveMollweideGap(latitude);

      points[index] =
        origin.x - 2 * reach * (longitude / Math.PI) * Math.sin(gap);
      points[index + 1] =
        origin.y - reach * Math.sign(latitude) * Math.cos(gap);
    } else {
      const depth = Math.sqrt(1 + Math.cos(latitude) * Math.cos(longitude / 2));

      points[index] =
        origin.x -
        (2 * reach * Math.cos(latitude) * Math.sin(longitude / 2)) / depth;
      points[index + 1] = origin.y - (reach * Math.sin(latitude)) / depth;
    }
  }

  return points;
}

/** How far from its center line a map is drawn. */
function readOuterDegrees(projection: SkyfieldFrame["projection"]): number {
  return projection === "mercator" ? MERCATOR_OUTER_DEGREES : 90;
}

/** How far from the pole a latitude's Mollweide angle t is, where 2t + sin 2t = π sin(latitude). */
function solveMollweideGap(latitude: number): number {
  const target =
    2 * Math.PI * Math.sin((Math.PI / 2 - Math.abs(latitude)) / 2) ** 2;
  const start = Math.cbrt(6 * target);
  // Twice the gap, u, where u - sin u is the target: its series near a pole.
  let double = start + start ** 3 / 60;

  // Closer to a pole the series is exact, and a step would lose digits.
  if (double > 0.01) {
    for (let step = 0; step < MOLLWEIDE_STEPS; step += 1) {
      double -= (double - Math.sin(double) - target) / (1 - Math.cos(double));
    }
  }

  return double / 2;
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
  {
    centerDeclinationDegrees,
    rotationDegrees,
  }: Pick<SkyfieldFrame, "centerDeclinationDegrees" | "rotationDegrees">,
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
  const { halfHeight, halfWidth } = computeRectangleEdge(frame);
  const x = frame.origin.x - point.x;
  const y = frame.origin.y - point.y;

  if (
    Math.abs(x) > halfWidth * (1 + EDGE_TOLERANCE) ||
    Math.abs(y) > halfHeight * (1 + EDGE_TOLERANCE)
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

/** The point of the sky drawn at a place on the screen, if any. */
function unprojectFromEllipse(
  { origin, projection, rotationDegrees, scale }: SkyfieldFrame,
  point: ScreenPoint,
): SkyPoint | undefined {
  // Parts of the way to the edge, across and up.
  const across = (origin.x - point.x) / (scale * Math.SQRT2);
  const up = (origin.y - point.y) / (scale * Math.SQRT1_2);

  if (Math.hypot(across, up) > 1 + EDGE_TOLERANCE) {
    return undefined;
  }

  // Rounding can put the edge's own points just past it.
  const rise = Math.max(-1, Math.min(1, up));
  const angle = Math.asin(rise);
  // A pole has every longitude, so any will do.
  const width = Math.max(Number.EPSILON, Math.cos(angle));
  const depth = Math.sqrt(1 - (across ** 2 + rise ** 2) / 2);
  const longitude =
    projection === "mollweide"
      ? Math.PI * Math.max(-1, Math.min(1, across / width))
      : 2 * Math.atan2(Math.SQRT2 * depth * across, 2 * depth ** 2 - 1);
  const sine =
    projection === "mollweide"
      ? (2 * angle + Math.sin(2 * angle)) / Math.PI
      : Math.SQRT2 * depth * rise;
  const degrees = longitude / RADIANS_PER_DEGREE + 180 - rotationDegrees;

  return [
    (((degrees / 15) % 24) + 24) % 24,
    Math.asin(Math.max(-1, Math.min(1, sine))) / RADIANS_PER_DEGREE,
  ];
}
