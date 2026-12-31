import { useMemo } from "react";

import { useSkyfieldProjection } from "../../../../../../components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection";
import { RADIANS_PER_DEGREE } from "../../../../../../components/skyfield-canvas/skyfield-canvas.constants";
import { REDUCED_MOTION_QUERY } from "../../../../../use-skyfield/skyfield.constants";
import {
  BODY_MOTION_DAMPING_RATE,
  BODY_SETTLE_PIXELS,
  CAMERA_DAMPING_RATE,
  SETTLE_EPSILON,
  TRANSITION_MILLISECONDS,
} from "../../../../use-skyfield-camera.constants";

import type {
  SkyfieldFrame,
  SkyPoint,
} from "../../../../../../components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
import type {
  SkyfieldCameraState,
  SkyfieldMotionState,
} from "../../../../use-skyfield-camera.types";
import type {
  EasingProjection,
  UseSkyfieldEasingResult,
} from "./use-skyfield-easing.types";

// 🧩 Hook

/**
 * Gives the damped steps the camera, the sky and a glide take.
 */
export function useSkyfieldEasing(): UseSkyfieldEasingResult {
  // 🪝 Hooks
  const {
    computeBackdropView,
    createPlaneFrame,
    measurePixelsPerRadian,
    projectSkyPoint,
    unprojectScreenPoint,
  } = useSkyfieldProjection();
  // Inline closures: a factory call here would pass the call depth limit.
  const steps = useMemo(() => {
    const projection = {
      computeBackdropView,
      createPlaneFrame,
      measurePixelsPerRadian,
      projectSkyPoint,
      unprojectScreenPoint,
    };

    return {
      driftSidereal: (motion: SkyfieldMotionState, seconds: number): boolean =>
        driftBackdrop(projection, motion, seconds),
      easeMotion: (motion: SkyfieldMotionState, seconds: number): boolean =>
        easeView(projection, motion, seconds),
    };
  }, [
    computeBackdropView,
    createPlaneFrame,
    measurePixelsPerRadian,
    projectSkyPoint,
    unprojectScreenPoint,
  ]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    ...steps,
    advanceTransition,
    prefersReducedMotion,
    shortestAngleDelta,
  };
}

// 🔏 Private Functions

/** Advances bodies one damped step across the plane and reports whether all have settled. */
function advanceBodies(
  projection: Readonly<EasingProjection>,
  motion: SkyfieldMotionState,
  alpha: number,
): boolean {
  const { viewport } = motion;
  let settled = true;

  if (viewport === undefined) {
    return settled;
  }

  const plane = projection.createPlaneFrame(viewport);

  for (const [slug, goal] of motion.targetBodies) {
    const from = motion.currentBodies.get(slug) ?? goal;
    const next = stepBody(projection, plane, { alpha, from, goal });

    settled &&= next === undefined;
    motion.currentBodies.set(slug, next ?? goal);
  }

  return settled;
}

/** Advances sidereal rotation one damped step along the shortest arc and reports whether settled. */
function advanceSidereal(motion: SkyfieldMotionState, alpha: number): boolean {
  const { currentSidereal, targetSidereal } = motion;

  if (currentSidereal === undefined || targetSidereal === undefined) {
    return true;
  }

  const delta = shortestAngleDelta(currentSidereal, targetSidereal);

  if (Math.abs(delta) < SETTLE_EPSILON) {
    motion.currentSidereal = targetSidereal;

    return true;
  }

  motion.currentSidereal = currentSidereal + delta * alpha;

  return false;
}

/** Moves a glide between layouts on to this moment, ending it once it has arrived. */
function advanceTransition(motion: SkyfieldMotionState, now: number): void {
  const { transition } = motion;

  if (transition === undefined) {
    return;
  }

  transition.startedAt ??= now;
  transition.progress = (now - transition.startedAt) / TRANSITION_MILLISECONDS;

  if (transition.progress >= 1) {
    motion.transition = undefined;
  }
}

/** Turns the backdrop about the pole, or slides it, at the link's speed, saying whether it stays still instead. */
function driftBackdrop(
  { computeBackdropView, measurePixelsPerRadian }: Readonly<EasingProjection>,
  motion: SkyfieldMotionState,
  seconds: number,
): boolean {
  const { options, sky, viewport } = motion;

  // Only the backdrop drifts.
  if (
    !options ||
    !viewport ||
    sky?.interactive !== false ||
    prefersReducedMotion()
  ) {
    return true;
  }

  const siderealDegrees =
    motion.currentSidereal ?? sky.sky.localSiderealDegrees;
  // The speed is at the window's middle, which a pole there has no turn for.
  const distance = measurePixelsPerRadian(
    computeBackdropView({ ...options, siderealDegrees }, viewport),
  );

  if (distance <= 0) {
    return true;
  }

  const degrees =
    ((options.pixelsPerSecond / distance) * seconds) / RADIANS_PER_DEGREE;

  motion.currentSidereal = (siderealDegrees + degrees) % 360;

  return false;
}

/** Eases the camera and the sky one damped step, saying whether both have arrived. */
function easeView(
  projection: Readonly<EasingProjection>,
  motion: SkyfieldMotionState,
  seconds: number,
): boolean {
  const alpha = 1 - Math.exp(-BODY_MOTION_DAMPING_RATE * seconds);
  const siderealDone = advanceSidereal(motion, alpha);
  const bodiesDone = advanceBodies(projection, motion, alpha);
  const next = interpolateCamera(
    motion.camera,
    motion.targetCamera,
    1 - Math.exp(-CAMERA_DAMPING_RATE * seconds),
  );
  const cameraDone = isCameraSettled(next, motion.targetCamera);

  motion.camera = cameraDone ? motion.targetCamera : next;

  return cameraDone && siderealDone && bodiesDone;
}

/** Moves camera state one damped step toward the target, wrapping longitude along the shortest arc. */
function interpolateCamera(
  current: Readonly<SkyfieldCameraState>,
  target: Readonly<SkyfieldCameraState>,
  alpha: number,
): SkyfieldCameraState {
  const deltaLon = shortestAngleDelta(
    current.longitudeDegrees,
    target.longitudeDegrees,
  );
  const nextLogZoom =
    Math.log(current.zoom) +
    (Math.log(target.zoom) - Math.log(current.zoom)) * alpha;

  return {
    active: target.active,
    altitudeDegrees:
      current.altitudeDegrees +
      (target.altitudeDegrees - current.altitudeDegrees) * alpha,
    longitudeDegrees: current.longitudeDegrees + deltaLon * alpha,
    zoom: Math.exp(nextLogZoom),
  };
}

/** Whether current camera state has settled close enough to the target to stop animating. */
function isCameraSettled(
  current: Readonly<SkyfieldCameraState>,
  target: Readonly<SkyfieldCameraState>,
): boolean {
  return (
    Math.abs(target.altitudeDegrees - current.altitudeDegrees) <
      SETTLE_EPSILON &&
    Math.abs(
      shortestAngleDelta(current.longitudeDegrees, target.longitudeDegrees),
    ) < SETTLE_EPSILON &&
    Math.abs(Math.log(target.zoom) - Math.log(current.zoom)) < SETTLE_EPSILON
  );
}

/** Whether the user prefers reduced motion. */
function prefersReducedMotion(): boolean {
  return globalThis.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** Shortest signed angle difference from `from` to `to`, in (-180, 180]. */
function shortestAngleDelta(from: number, to: number): number {
  return ((((to - from + 540) % 360) + 360) % 360) - 180;
}

/** Where a body stands after one damped step, or nothing once it has arrived. */
function stepBody(
  { projectSkyPoint, unprojectScreenPoint }: Readonly<EasingProjection>,
  plane: SkyfieldFrame,
  step: Readonly<{ alpha: number; from: SkyPoint; goal: SkyPoint }>,
): SkyPoint | undefined {
  const from = projectSkyPoint(plane, step.from);
  const to = projectSkyPoint(plane, step.goal);

  if (!from || !to) {
    return undefined;
  }

  const dx = to.x - from.x;
  const dy = to.y - from.y;

  return Math.hypot(dx, dy) < BODY_SETTLE_PIXELS
    ? undefined
    : unprojectScreenPoint(plane, {
        x: from.x + dx * step.alpha,
        y: from.y + dy * step.alpha,
      });
}
