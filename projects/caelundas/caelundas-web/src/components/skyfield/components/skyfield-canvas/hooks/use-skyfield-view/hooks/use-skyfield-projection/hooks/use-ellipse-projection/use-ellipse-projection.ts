import { DEFAULT_OBSERVER } from "../../../../../../../../hooks/use-skyfield/skyfield.constants";
import { RADIANS_PER_DEGREE } from "../../../../../../skyfield-canvas.constants";
import {
  ELLIPSE_BACKDROP_MARGIN,
  MOLLWEIDE_STEPS,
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
import type { UseEllipseProjectionResult } from "./use-ellipse-projection.types";

// 🧩 Hook

/**
 * Gives the maps of the whole sky in an ellipse: seen from inside, so right ascension grows to the left.
 */
export function useEllipseProjection(): UseEllipseProjectionResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    computeEllipse,
    computeEllipseBackdrop,
    computeEllipseView,
    crossesEllipse,
    projectOntoEllipse,
    unprojectFromEllipse,
  };
}

// 🔏 Private Functions

/** The ellipse the map fills, 2√2 by √2 radians about its middle. */
function computeEllipse({ scale }: SkyfieldFrame): SkyfieldMapEdge {
  return {
    halfHeight: scale * Math.SQRT1_2,
    halfWidth: scale * Math.SQRT2,
    isRectangle: false,
  };
}

/** The backdrop: the whole ellipse in the window, with a margin. */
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
    ...computeEllipseView(camera, viewport, settings),
    scale:
      Math.min(
        viewport.width / (2 * Math.SQRT2),
        viewport.height / Math.SQRT2,
      ) / ELLIPSE_BACKDROP_MARGIN,
  };
}

/** The camera's view: the equator stays across the middle of the window. */
function computeEllipseView(
  camera: Readonly<SkyfieldCameraPose>,
  viewport: Viewport,
  settings: SkyfieldMapSettings,
): SkyfieldFrame {
  const center = { x: viewport.width / 2, y: viewport.height / 2 };

  return {
    center,
    centerDeclinationDegrees: 0,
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

/** Whether two places are more than half the map apart, each measured across the map at its own height. */
function crossesEllipse(
  frame: SkyfieldFrame,
  from: ScreenPoint,
  to: ScreenPoint,
): boolean {
  return Math.abs(measureSide(frame, from) - measureSide(frame, to)) > 1;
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

/** Each hour and degree pair's x and y. */
function projectOntoEllipse(
  { origin, projection, rotationDegrees, scale }: SkyfieldFrame,
  coordinates: Float64Array,
): Float64Array {
  // Half the farthest place across, and the farthest up.
  const reach = scale * Math.SQRT1_2;
  const points = new Float64Array(coordinates.length);

  for (let index = 0; index < coordinates.length; index += 2) {
    // From the meridian in the middle, 180° minus the turn; in (-180, 180].
    const turn = Number(coordinates[index]) * 15 + rotationDegrees - 180;
    const longitude =
      (turn - 360 * Math.ceil((turn - 180) / 360)) * RADIANS_PER_DEGREE;
    const latitude = Number(coordinates[index + 1]) * RADIANS_PER_DEGREE;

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

/** The point of the sky drawn at a place on the screen, if any. */
function unprojectFromEllipse(
  { origin, projection, rotationDegrees, scale }: SkyfieldFrame,
  point: ScreenPoint,
): SkyPoint | undefined {
  // Parts of the way to the edge, across and up.
  const across = (origin.x - point.x) / (scale * Math.SQRT2);
  const up = (origin.y - point.y) / (scale * Math.SQRT1_2);

  if (Math.hypot(across, up) > 1 + RIM_TOLERANCE) {
    return undefined;
  }

  // Rounding can put the rim's own points just past it.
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
