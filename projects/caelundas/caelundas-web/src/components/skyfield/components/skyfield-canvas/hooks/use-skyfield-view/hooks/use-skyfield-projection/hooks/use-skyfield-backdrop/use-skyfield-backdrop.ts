import {
  BACKDROP_FIELD_OF_VIEW_DEGREES,
  DEFAULT_OPTIONS,
  OBLIQUITY_DEGREES,
} from "../../../../../../../../hooks/use-skyfield/skyfield.constants";
import { RADIANS_PER_DEGREE } from "../../../../../../skyfield-canvas.constants";
import {
  OUTER_DEGREES,
  POLAR_VIEW_OUTER_DEGREES,
  RING_MARGIN_PIXELS,
  TUNING_MARGIN_PIXELS,
} from "../../../../skyfield-projection.constants";

import {
  BACKDROP_SCALES,
  CROWDED_PROJECTIONS,
  CROWDED_ZOOM,
  MIDDLE_RADIANS,
} from "./skyfield-backdrop.constants";

import type {
  SkyfieldFrame,
  Viewport,
} from "../../../../use-skyfield-view.types";
import type { BackdropSettings } from "../../use-skyfield-projection.types";
import type { UseSkyfieldBackdropResult } from "./use-skyfield-backdrop.types";

// 🧩 Hook

/**
 * Gives the sky behind the other layouts: the stereographic close-up of the ecliptic, and every other map turned to have it as axis.
 */
export function useSkyfieldBackdrop(): UseSkyfieldBackdropResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    computeBackdropView,
    computeTuningView,
    measurePixelsPerRadian,
  };
}

// 🔏 Private Functions

/** The stereographic close-up, or another map with the ecliptic along its equator, opening on the same point. */
function computeBackdropView(
  settings: BackdropSettings,
  viewport: Viewport,
): SkyfieldFrame {
  const { pole, projection, standardParallelDegrees } = settings;

  if (projection === "stereographic") {
    return computeDomeBackdrop(settings, viewport);
  }

  const center = { x: viewport.width / 2, y: viewport.height / 2 };
  const ascension = (settings.siderealDegrees + 180) * RADIANS_PER_DEGREE;
  // The ecliptic longitude of the ecliptic's point at that right ascension.
  const longitude =
    Math.atan2(
      Math.sin(ascension),
      Math.cos(ascension) * Math.cos(OBLIQUITY_DEGREES * RADIANS_PER_DEGREE),
    ) / RADIANS_PER_DEGREE;
  const isAimed = projection === "gnomonic" || projection === "orthographic";
  const fieldOfView =
    (BACKDROP_FIELD_OF_VIEW_DEGREES * settings.verticalFieldOfViewDegrees) /
    DEFAULT_OPTIONS.verticalFieldOfViewDegrees;
  // As close as the stereographic view gets for the same setting, and as far.
  const zoom =
    BACKDROP_FIELD_OF_VIEW_DEGREES / Math.min(90, Math.max(2, fieldOfView));

  return {
    // Half the sky at most fits these two, so they look at the ecliptic itself.
    aimDegrees: isAimed ? 90 : 0,
    center,
    centerDeclinationDegrees: 0,
    origin: center,
    outerPolarDegrees: POLAR_VIEW_OUTER_DEGREES,
    pole: isAimed ? "north" : pole,
    projection,
    rotationDegrees: 180 - longitude,
    scale: BACKDROP_SCALES[projection]({
      ...viewport,
      standardParallelDegrees,
      zoom,
    }),
    standardParallelDegrees,
    tiltDegrees: OBLIQUITY_DEGREES,
    viewport,
    zoom: CROWDED_PROJECTIONS.includes(projection)
      ? Math.min(1, CROWDED_ZOOM * Math.max(1, zoom))
      : 1,
  };
}

/** The stereographic backdrop: the window's height spans the field of view about the ecliptic, which it follows as the sky turns. */
function computeDomeBackdrop(
  settings: BackdropSettings,
  viewport: Viewport,
): SkyfieldFrame {
  // No helpers below: the camera loop is at the call depth limit.
  const fieldOfView =
    (BACKDROP_FIELD_OF_VIEW_DEGREES * settings.verticalFieldOfViewDegrees) /
    DEFAULT_OPTIONS.verticalFieldOfViewDegrees;
  const reach = Math.min(90, Math.max(2, fieldOfView)) / 2;
  // The ecliptic's declination at the window's middle, half a turn from hour 0.
  const declination =
    Math.atan(
      -Math.tan(OBLIQUITY_DEGREES * RADIANS_PER_DEGREE) *
        Math.sin(settings.siderealDegrees * RADIANS_PER_DEGREE),
    ) / RADIANS_PER_DEGREE;
  // Half-angle tangents, the stereographic radii of the two edges.
  const half = RADIANS_PER_DEGREE / 2;
  const topTangent = Math.tan((90 - declination - reach) * half);
  const scale =
    viewport.height /
    (Math.tan((90 - declination + reach) * half) - topTangent);

  return {
    aimDegrees: 0,
    center: { x: viewport.width / 2, y: viewport.height / 2 },
    centerDeclinationDegrees: 0,
    origin: { x: viewport.width / 2, y: -scale * topTangent },
    outerPolarDegrees: OUTER_DEGREES,
    // The ecliptic is followed below the north pole, whichever the link names.
    pole: "north",
    projection: "stereographic",
    rotationDegrees: -settings.siderealDegrees,
    scale,
    standardParallelDegrees: 0,
    tiltDegrees: 0,
    viewport,
    zoom: 1,
  };
}

/** The backdrop zoomed out until its whole star ring fits the window, on a square of its background. */
function computeTuningView(
  backdrop: SkyfieldFrame,
  background: string,
): { background: string; frame: SkyfieldFrame } {
  // Only the stereographic close-up is cut from a ring; the others show most of the sky.
  if (backdrop.projection !== "stereographic") {
    return { background, frame: backdrop };
  }

  const { origin, viewport } = backdrop;
  // The ring passes the window's farthest corner, and its nearest edge.
  const outer =
    Math.hypot(viewport.width / 2, viewport.height - origin.y) +
    RING_MARGIN_PIXELS;
  const inner = Math.max(0, -origin.y - RING_MARGIN_PIXELS);
  const smaller = Math.min(viewport.width, viewport.height);
  const side = `${String(smaller)}px`;
  const fit = smaller / (2 * (outer + TUNING_MARGIN_PIXELS));

  return {
    background: `${background} center / ${side} ${side} no-repeat`,
    frame: {
      ...backdrop,
      origin: backdrop.center,
      scale: backdrop.scale * fit,
      tuning: { backdrop, inner: inner * fit, outer: outer * fit },
      zoom: fit,
    },
  };
}

/** Pixels the ecliptic drifts at the window's middle, or around a wheel, as the sky turns a radian. */
function measurePixelsPerRadian(frame: SkyfieldFrame): number {
  if (frame.projection === "stereographic") {
    return frame.center.y - frame.origin.y;
  }

  const tilt = frame.tiltDegrees * RADIANS_PER_DEGREE;
  const longitude = (180 - frame.rotationDegrees) * RADIANS_PER_DEGREE;
  // Right ascension runs unevenly along the ecliptic, by a tenth at most.
  const stretch =
    (1 - (Math.sin(tilt) * Math.sin(longitude)) ** 2) / Math.cos(tilt);
  const parallel =
    frame.projection === "equirectangular" ? frame.standardParallelDegrees : 0;

  return (
    frame.scale *
    MIDDLE_RADIANS[frame.projection] *
    Math.cos(parallel * RADIANS_PER_DEGREE) *
    stretch
  );
}
