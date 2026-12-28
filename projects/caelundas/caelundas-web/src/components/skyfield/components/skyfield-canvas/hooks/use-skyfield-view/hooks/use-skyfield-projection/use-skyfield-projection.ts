import {
  DEFAULT_OBSERVER,
  MINIMUM_BOTTOM_ALTITUDE_DEGREES,
  OBLIQUITY_DEGREES,
  POLE_MARGIN_DEGREES,
} from "../../../../../../hooks/use-skyfield/skyfield.constants";
import { RADIANS_PER_DEGREE } from "../../../../skyfield-canvas.constants";
import {
  OUTER_DEGREES,
  POLAR_VIEW_OUTER_DEGREES,
  REFERENCE_SPAN,
  RING_MARGIN_PIXELS,
  TUNING_MARGIN_PIXELS,
} from "../../skyfield-projection.constants";

import type { SkyfieldTransition } from "../../../../../../hooks/use-skyfield-camera/use-skyfield-camera.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
  SkyPoint,
  Viewport,
} from "../../use-skyfield-view.types";
import type { UseSkyfieldProjectionResult } from "./use-skyfield-projection.types";

// 🧩 Hook

/**
 * Gives the polar projection between the sky and the screen.
 */
export function useSkyfieldProjection(): UseSkyfieldProjectionResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    blendFrames,
    computeBackdropView,
    computeEclipticLongitude,
    computePolarView,
    computeTuningView,
    createPlaneFrame,
    isOnCanvas,
    projectCoordinates,
    projectSkyPoint,
    unprojectScreenPoint,
  };
}

// 🔏 Private Functions

/** The view part of the way through a glide, slow at both ends, turning the shorter way at the start and keeping to it. */
function blendFrames(
  transition: SkyfieldTransition | undefined,
  to: SkyfieldFrame,
): SkyfieldFrame {
  if (transition === undefined) {
    return to;
  }

  const { from, progress } = transition;
  const eased = progress ** 2 * (3 - 2 * progress);
  const rest = 1 - eased;
  const turn = to.rotationDegrees - from.rotationDegrees;

  // The goal moves too: the turn nearest the last never flips to the other way.
  transition.turnDegrees =
    turn - 360 * Math.round((turn - transition.turnDegrees) / 360);

  return {
    ...to,
    outerPolarDegrees: Math.max(from.outerPolarDegrees, to.outerPolarDegrees),
    pole: {
      x: from.pole.x * rest + to.pole.x * eased,
      y: from.pole.y * rest + to.pole.y * eased,
    },
    rotationDegrees: from.rotationDegrees + transition.turnDegrees * eased,
    scale: from.scale ** rest * to.scale ** eased,
    zoom: from.zoom ** rest * to.zoom ** eased,
  };
}

/** The backdrop: the window's height spans the field of view, pole above. */
function computeBackdropView(
  settings: Readonly<{
    bottomAltitudeDegrees: number;
    latitudeDegrees: number;
    siderealDegrees: number;
    verticalFieldOfViewDegrees: number;
  }>,
  viewport: Viewport,
): SkyfieldFrame {
  // No helpers below: the camera loop is at the call depth limit.
  const bottomAltitude = Math.min(
    89,
    Math.max(MINIMUM_BOTTOM_ALTITUDE_DEGREES, settings.bottomAltitudeDegrees),
  );
  const bottomPolar = settings.latitudeDegrees - bottomAltitude;
  // The pole stays above the top edge.
  const fieldOfView = Math.min(
    90,
    Math.max(2, settings.verticalFieldOfViewDegrees),
    Math.max(2, bottomPolar - POLE_MARGIN_DEGREES),
  );
  // Half-angle tangents, the stereographic radii of the two edges.
  const half = RADIANS_PER_DEGREE / 2;
  const topTangent = Math.tan((bottomPolar - fieldOfView) * half);
  const scale = viewport.height / (Math.tan(bottomPolar * half) - topTangent);

  return {
    center: { x: viewport.width / 2, y: viewport.height / 2 },
    outerPolarDegrees: OUTER_DEGREES,
    pole: { x: viewport.width / 2, y: -scale * topTangent },
    rotationDegrees: -settings.siderealDegrees,
    scale,
    viewport,
    zoom: 1,
  };
}

/** The ecliptic longitude in degrees of a point of the sky. */
function computeEclipticLongitude([hours, degrees]: SkyPoint): number {
  const ascension = hours * 15 * RADIANS_PER_DEGREE;
  const obliquity = OBLIQUITY_DEGREES * RADIANS_PER_DEGREE;

  return (
    Math.atan2(
      Math.sin(ascension) * Math.cos(obliquity) +
        Math.tan(degrees * RADIANS_PER_DEGREE) * Math.sin(obliquity),
      Math.cos(ascension),
    ) / RADIANS_PER_DEGREE
  );
}

/** The camera's view, zoomed about the screen centre's altitude. */
function computePolarView(
  camera: Readonly<{
    altitudeDegrees: number;
    longitudeDegrees: number;
    zoom: number;
  }>,
  viewport: Viewport,
  settings: Readonly<{ siderealDegrees: number }>,
): SkyfieldFrame {
  const scale = (camera.zoom * viewport.height) / REFERENCE_SPAN;
  // No helpers below: the camera loop is at the call depth limit.
  const center = { x: viewport.width / 2, y: viewport.height / 2 };
  const polePolar = (90 - camera.altitudeDegrees) * RADIANS_PER_DEGREE;

  return {
    center,
    outerPolarDegrees: POLAR_VIEW_OUTER_DEGREES,
    pole: { x: center.x, y: center.y - scale * Math.tan(polePolar / 2) },
    rotationDegrees: -(
      settings.siderealDegrees +
      (camera.longitudeDegrees - DEFAULT_OBSERVER.longitudeDegrees)
    ),
    scale,
    viewport,
    zoom: camera.zoom,
  };
}

/** The backdrop zoomed out until its whole star ring fits the window, on a square of its background. */
function computeTuningView(
  backdrop: SkyfieldFrame,
  background: string,
): { background: string; frame: SkyfieldFrame } {
  const { pole, viewport } = backdrop;
  // The ring passes the window's farthest corner, and its nearest edge.
  const outer =
    Math.hypot(viewport.width / 2, viewport.height - pole.y) +
    RING_MARGIN_PIXELS;
  const inner = Math.max(0, -pole.y - RING_MARGIN_PIXELS);
  const smaller = Math.min(viewport.width, viewport.height);
  const side = `${String(smaller)}px`;
  const fit = smaller / (2 * (outer + TUNING_MARGIN_PIXELS));

  return {
    background: `${background} center / ${side} ${side} no-repeat`,
    frame: {
      ...backdrop,
      pole: backdrop.center,
      scale: backdrop.scale * fit,
      tuning: { backdrop, inner: inner * fit, outer: outer * fit },
      zoom: fit,
    },
  };
}

/** The unturned plane at zoom 1 about the pole that targets are framed on. */
function createPlaneFrame(viewport: Viewport): SkyfieldFrame {
  return {
    center: { x: viewport.width / 2, y: viewport.height / 2 },
    outerPolarDegrees: OUTER_DEGREES,
    pole: { x: 0, y: 0 },
    rotationDegrees: 0,
    scale: viewport.height / REFERENCE_SPAN,
    viewport,
    zoom: 1,
  };
}

/** Whether anything within a reach of a place falls on the canvas. */
function isOnCanvas(
  { height, width }: Viewport,
  { x, y }: ScreenPoint,
  reach: number,
): boolean {
  return (
    x >= -reach && y >= -reach && x <= width + reach && y <= height + reach
  );
}

/** Stereographic x and y of each hour and degree pair; NaN where not drawn. Facing north, hours run clockwise. */
function projectCoordinates(
  frame: SkyfieldFrame,
  coordinates: Float64Array,
): Float64Array {
  const { outerPolarDegrees, pole, rotationDegrees, scale } = frame;
  const { inner, outer } = frame.tuning ?? {
    inner: Number.NEGATIVE_INFINITY,
    outer: Number.POSITIVE_INFINITY,
  };
  const points = new Float64Array(coordinates.length).fill(Number.NaN);

  for (let index = 0; index < coordinates.length; index += 2) {
    const polar = 90 - Number(coordinates[index + 1]);
    const radius = scale * Math.tan((polar * RADIANS_PER_DEGREE) / 2);

    if (
      polar <= outerPolarDegrees &&
      polar < 180 &&
      radius >= inner &&
      radius <= outer
    ) {
      const angle =
        (Number(coordinates[index]) * 15 + rotationDegrees) *
        RADIANS_PER_DEGREE;

      points[index] = pole.x + radius * Math.sin(angle);
      points[index + 1] = pole.y - radius * Math.cos(angle);
    }
  }

  return points;
}

/** Where one point of the sky is drawn, if it is. */
function projectSkyPoint(
  frame: SkyfieldFrame,
  [rightAscensionHours, declinationDegrees]: SkyPoint,
): ScreenPoint | undefined {
  const [x = Number.NaN, y = Number.NaN] = projectCoordinates(
    frame,
    Float64Array.of(rightAscensionHours, declinationDegrees),
  );

  return Number.isNaN(x) ? undefined : { x, y };
}

/** The point of the sky drawn at a place on the screen, if any. */
function unprojectScreenPoint(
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
