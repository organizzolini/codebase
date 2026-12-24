import {
  getSkyfieldPlaybackBracket,
  getSkyfieldPlaybackClockMs,
} from "../../../../components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import {
  computeBackdropView,
  createPlaneFrame,
  projectSkyPoint,
  unprojectScreenPoint,
} from "../../../../components/skyfield-canvas/hooks/use-skyfield-view/skyfield-projection.utilities";
import { RADIANS_PER_DEGREE } from "../../../../components/skyfield-canvas/skyfield-canvas.constants";
import {
  REDUCED_MOTION_QUERY,
  SKYFIELD_DETAILS_STORE,
} from "../../../use-skyfield/skyfield.constants";
import {
  BODY_MOTION_DAMPING_RATE,
  BODY_SETTLE_PIXELS,
  CAMERA_DAMPING_RATE,
  SETTLE_EPSILON,
  TRANSITION_MILLISECONDS,
} from "../../use-skyfield-camera.constants";

import type {
  SkyfieldFrame,
  SkyPoint,
} from "../../../../components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
import type { SkyfieldSceneBody } from "../../../../components/skyfield-canvas/skyfield-canvas.types";
import type { SkyfieldBodyDetail } from "../../../use-skyfield/skyfield.types";
import type {
  SkyfieldCommitted,
  SkyfieldOptions,
} from "../../../use-skyfield/use-skyfield.types";
import type {
  SkyfieldCameraState,
  SkyfieldMotionState,
} from "../../use-skyfield-camera.types";

// 🌎 Public Functions

/** Moves a glide between layouts on to this moment, ending it once it has arrived. */
export function advanceTransition(
  motion: SkyfieldMotionState,
  now: number,
): void {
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

/** Turns the backdrop about the pole at the link's speed, saying whether it stays still instead. */
export function driftSidereal(
  motion: SkyfieldMotionState,
  seconds: number,
): boolean {
  const { options, sky, viewport } = motion;

  // The layout's own sky is held until the backdrop's arrives.
  if (
    !options ||
    !viewport ||
    sky?.interactive !== false ||
    prefersReducedMotion()
  ) {
    return true;
  }

  const { center, pole } = computeBackdropView(
    { ...options, siderealDegrees: 0 },
    viewport,
  );
  // The speed is at the window's middle, which a pole below it has no turn for.
  const distance = center.y - pole.y;

  if (distance <= 0) {
    return true;
  }

  const degrees =
    ((options.pixelsPerSecond / distance) * seconds) / RADIANS_PER_DEGREE;

  motion.currentSidereal =
    ((motion.currentSidereal ?? sky.sky.localSiderealDegrees) + degrees) % 360;

  return false;
}

/** Eases the camera and the sky one damped step, saying whether both have arrived. */
export function easeMotion(
  motion: SkyfieldMotionState,
  seconds: number,
): boolean {
  const alpha = 1 - Math.exp(-BODY_MOTION_DAMPING_RATE * seconds);
  const siderealDone = advanceSidereal(motion, alpha);
  const bodiesDone = advanceBodies(motion, alpha);
  const next = interpolateCamera(
    motion.camera,
    motion.targetCamera,
    1 - Math.exp(-CAMERA_DAMPING_RATE * seconds),
  );
  const cameraDone = isCameraSettled(next, motion.targetCamera);

  motion.camera = cameraDone ? motion.targetCamera : next;

  return cameraDone && siderealDone && bodiesDone;
}

/** The plotted bodies where they now stand. */
export function listDrawnBodies(
  motion: Readonly<SkyfieldMotionState>,
): SkyfieldSceneBody[] {
  const bodies: SkyfieldSceneBody[] = [];

  for (const [slug, point] of motion.currentBodies) {
    const detail = motion.bodyDetails.get(slug);

    if (detail !== undefined) {
      const { color, name, radius } = detail;

      bodies.push({ color, name, point, radius, slug });
    }
  }

  return bodies;
}

/** Whether the user prefers reduced motion. */
export function prefersReducedMotion(): boolean {
  return globalThis.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** Where each plotted body stands, by slug. */
export function readBodyTargets(
  bodies: readonly SkyfieldBodyDetail[],
): Map<string, SkyPoint> {
  const map = new Map<string, SkyPoint>();

  for (const body of bodies) {
    map.set(body.slug, [body.rightAscensionHours, body.declinationDegrees]);
  }

  return map;
}

/** What the motion has to draw: null while the last drawing is to be held. */
export function readDrawable(
  motion: Readonly<SkyfieldMotionState>,
  fromPlayback: boolean,
):
  | null
  | undefined
  | {
      options: SkyfieldOptions;
      sky: SkyfieldCommitted;
      viewport: NonNullable<SkyfieldMotionState["viewport"]>;
    } {
  const { options, sky, viewport } = motion;

  if (!options || !sky || !viewport) {
    return undefined;
  }

  // Held until the layout's own sky arrives and starts, then while playback
  // is about to draw.
  return sky.interactive !== options.interactive ||
    (motion.initialized
      ? !fromPlayback && SKYFIELD_DETAILS_STORE.playbackDrawing
      : sky.interactive)
    ? null
    : { options, sky, viewport };
}

/** Clears active animation state when leaving the Skyfield layout. */
export function resetMotionState(motion: SkyfieldMotionState): void {
  cancelAnimationFrame(motion.frameId);
  motion.frameId = 0;
  motion.initialized = false;
  motion.lockedRangeStartMs = undefined;
  motion.currentBodies.clear();
  motion.targetBodies.clear();
  motion.currentSidereal = undefined;
  motion.targetSidereal = undefined;
}

/** Samples linearly interpolated body positions between two playback keyframes. */
export function sampleAndApplyPlaybackFrame(
  motion: SkyfieldMotionState,
): boolean {
  const clockMs = getSkyfieldPlaybackClockMs();
  const bracket = getSkyfieldPlaybackBracket(clockMs);

  if (motion.sky?.interactive !== true || bracket === undefined) {
    return false;
  }

  const interpolated = interpolateBracketBodies(bracket, clockMs);

  motion.currentBodies = interpolated;
  motion.targetBodies = interpolated;

  return true;
}

/** Shortest signed angle difference from `from` to `to`, in (-180, 180]. */
export function shortestAngleDelta(from: number, to: number): number {
  return ((((to - from + 540) % 360) + 360) % 360) - 180;
}

/** Whether the sky dome's sidereal orientation should stay locked across incoming skies. */
export function shouldLockSidereal(
  motion: Readonly<SkyfieldMotionState>,
  playback: Readonly<{
    currentTimeMs: number;
    playing: boolean;
    rangeStartMs: number;
  }>,
): boolean {
  return (
    motion.initialized &&
    playback.rangeStartMs > 0 &&
    (playback.playing ||
      playback.currentTimeMs > playback.rangeStartMs ||
      motion.lockedRangeStartMs === playback.rangeStartMs)
  );
}

/** Turns the sky toward a newly arrived sky's sidereal angle, unless playback holds the dome's orientation. */
export function updateTargetSidereal(
  siderealDegrees: number,
  motion: SkyfieldMotionState,
  playback: Parameters<typeof shouldLockSidereal>[1],
): void {
  if (shouldLockSidereal(motion, playback)) {
    return;
  }

  motion.lockedRangeStartMs = playback.rangeStartMs;
  motion.targetSidereal = siderealDegrees;
}

// 🔏 Private Functions

/** Advances bodies one damped step across the plane and reports whether all have settled. */
function advanceBodies(motion: SkyfieldMotionState, alpha: number): boolean {
  const { viewport } = motion;
  let settled = true;

  if (viewport === undefined) {
    return settled;
  }

  const plane = createPlaneFrame(viewport);

  for (const [slug, goal] of motion.targetBodies) {
    const from = motion.currentBodies.get(slug) ?? goal;
    const next = stepBody(plane, { alpha, from, goal });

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

/** Linearly interpolates each body's `(RA, Dec)` between two keyframes. */
function interpolateBracketBodies(
  bracket: Readonly<{
    after: {
      bodies: readonly {
        declinationDegrees: number;
        rightAscensionHours: number;
        slug: string;
      }[];
      timeMs: number;
    };
    before: {
      bodies: readonly {
        declinationDegrees: number;
        rightAscensionHours: number;
        slug: string;
      }[];
      timeMs: number;
    };
  }>,
  clockMs: number,
): Map<string, SkyPoint> {
  const span = bracket.after.timeMs - bracket.before.timeMs;
  const fraction =
    span <= 0
      ? 0
      : Math.min(1, Math.max(0, (clockMs - bracket.before.timeMs) / span));
  const afterBySlug = new Map<
    string,
    { declinationDegrees: number; rightAscensionHours: number; slug: string }
  >();

  for (const body of bracket.after.bodies) {
    afterBySlug.set(body.slug, body);
  }
  const result = new Map<string, SkyPoint>();

  for (const start of bracket.before.bodies) {
    const end = afterBySlug.get(start.slug) ?? start;
    const deltaRightAscension =
      ((((end.rightAscensionHours - start.rightAscensionHours + 36) % 24) +
        24) %
        24) -
      12;
    const rightAscension =
      start.rightAscensionHours + deltaRightAscension * fraction;
    const declination =
      start.declinationDegrees +
      (end.declinationDegrees - start.declinationDegrees) * fraction;
    result.set(start.slug, [rightAscension, declination]);
  }

  return result;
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

/** Where a body stands after one damped step, or nothing once it has arrived. */
function stepBody(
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
