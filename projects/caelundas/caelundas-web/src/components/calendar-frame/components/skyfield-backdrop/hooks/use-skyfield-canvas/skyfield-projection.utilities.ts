import { RADIANS_PER_DEGREE } from "../use-skyfield-camera/use-skyfield-camera.constants";
import { clampNumber } from "../use-skyfield-overrides/skyfield-geometry.utilities";
import {
  DEFAULT_OBSERVER,
  MINIMUM_BOTTOM_ALTITUDE_DEGREES,
  POLE_MARGIN_DEGREES,
} from "../use-skyfield/skyfield.constants";

import {
  OUTER_DEGREES,
  POLAR_VIEW_OUTER_DEGREES,
  RING_MARGIN_PIXELS,
  TUNING_MARGIN_PIXELS,
} from "./skyfield-projection.constants";

import type {
  ScreenPoint,
  SkyfieldFrame,
  SkyPoint,
  Viewport,
} from "./skyfield-projection.types";

// 🌎 Public Functions

/** The backdrop: the window's height spans the field of view, pole above. */
export function computeBackdropView(
  settings: Readonly<{
    bottomAltitudeDegrees: number;
    latitudeDegrees: number;
    siderealDegrees: number;
    verticalFieldOfViewDegrees: number;
  }>,
  viewport: Viewport,
): SkyfieldFrame {
  const bottomAltitude = clampNumber(
    settings.bottomAltitudeDegrees,
    MINIMUM_BOTTOM_ALTITUDE_DEGREES,
    89,
  );
  const bottomPolar = settings.latitudeDegrees - bottomAltitude;
  // The pole stays above the top edge.
  const fieldOfView = Math.min(
    clampNumber(settings.verticalFieldOfViewDegrees, 2, 90),
    Math.max(2, bottomPolar - POLE_MARGIN_DEGREES),
  );
  const topTangent = tangentOfHalf(bottomPolar - fieldOfView);
  const scale = viewport.height / (tangentOfHalf(bottomPolar) - topTangent);

  return {
    center: centerOf(viewport),
    outerPolarDegrees: OUTER_DEGREES,
    pole: { x: viewport.width / 2, y: -scale * topTangent },
    projection: "stereographic",
    rotationDegrees: -settings.siderealDegrees,
    scale,
    viewport,
    zoom: 1,
  };
}

/** The camera's view, zoomed about the screen centre's altitude. */
export function computePolarView(
  camera: Readonly<{
    altitudeDegrees: number;
    longitudeDegrees: number;
    zoom: number;
  }>,
  viewport: Viewport,
  settings: Readonly<{ siderealDegrees: number }>,
): SkyfieldFrame {
  const scale = camera.zoom * referenceScale(viewport);

  return {
    center: centerOf(viewport),
    outerPolarDegrees: POLAR_VIEW_OUTER_DEGREES,
    pole: {
      x: viewport.width / 2,
      y:
        viewport.height / 2 -
        scale * tangentOfHalf(90 - camera.altitudeDegrees),
    },
    projection: "stereographic",
    rotationDegrees: -(
      settings.siderealDegrees +
      (camera.longitudeDegrees - DEFAULT_OBSERVER.longitudeDegrees)
    ),
    scale,
    viewport,
    zoom: camera.zoom,
  };
}

/** The backdrop zoomed out until its whole star ring fits the window. */
export function computeTuningView(backdrop: SkyfieldFrame): SkyfieldFrame {
  const { pole, viewport } = backdrop;
  // The ring passes the window's farthest corner, and its nearest edge.
  const outer =
    Math.hypot(viewport.width / 2, viewport.height - pole.y) +
    RING_MARGIN_PIXELS;
  const inner = Math.max(0, -pole.y - RING_MARGIN_PIXELS);
  const fit =
    Math.min(viewport.width, viewport.height) /
    (2 * (outer + TUNING_MARGIN_PIXELS));

  return {
    ...backdrop,
    pole: centerOf(viewport),
    scale: backdrop.scale * fit,
    starRing: { inner: inner * fit, outer: outer * fit },
    zoom: fit,
  };
}

/** The unturned plane at zoom 1 about the pole that targets are framed on. */
export function createPlaneFrame(viewport: Viewport): SkyfieldFrame {
  return {
    center: centerOf(viewport),
    outerPolarDegrees: OUTER_DEGREES,
    pole: { x: 0, y: 0 },
    projection: "stereographic",
    rotationDegrees: 0,
    scale: referenceScale(viewport),
    viewport,
    zoom: 1,
  };
}

/**
 * Where a point of the sky is drawn, if it is; facing north, right ascension
 * runs clockwise.
 */
export function projectSkyPoint(
  frame: SkyfieldFrame,
  [rightAscensionHours, declinationDegrees]: SkyPoint,
): ScreenPoint | undefined {
  const polar = 90 - declinationDegrees;

  if (polar > frame.outerPolarDegrees || polar >= 180) {
    return undefined;
  }

  const radius = frame.scale * tangentOfHalf(polar);
  const { starRing } = frame;

  if (starRing && (radius < starRing.inner || radius > starRing.outer)) {
    return undefined;
  }

  const angle =
    (rightAscensionHours * 15 + frame.rotationDegrees) * RADIANS_PER_DEGREE;

  return {
    x: frame.pole.x + radius * Math.sin(angle),
    y: frame.pole.y - radius * Math.cos(angle),
  };
}

/** The point of the sky drawn at a place on the screen, if any. */
export function unprojectScreenPoint(
  frame: SkyfieldFrame,
  point: ScreenPoint,
): SkyPoint | undefined {
  const x = point.x - frame.pole.x;
  const y = point.y - frame.pole.y;
  const polar =
    (2 * Math.atan(Math.hypot(x, y) / frame.scale)) / RADIANS_PER_DEGREE;

  if (polar > frame.outerPolarDegrees) {
    return undefined;
  }

  const degrees =
    Math.atan2(x, -y) / RADIANS_PER_DEGREE - frame.rotationDegrees;

  return [(((degrees / 15) % 24) + 24) % 24, 90 - polar];
}

// 🔏 Private Functions

/** The middle of the window. */
function centerOf({ height, width }: Viewport): ScreenPoint {
  return { x: width / 2, y: height / 2 };
}

/** The camera's pixels at 90° from the pole, before zoom. */
function referenceScale({ height }: Viewport): number {
  return height / (tangentOfHalf(90) - tangentOfHalf(POLE_MARGIN_DEGREES));
}

/** The tangent of half an angle in degrees, the stereographic radius. */
function tangentOfHalf(degrees: number): number {
  return Math.tan((degrees * RADIANS_PER_DEGREE) / 2);
}
