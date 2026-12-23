import { DEFAULT_CALENDAR_SYMBOLS } from "../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.constants";
import { getSkyfieldPlayback } from "../../../../components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import {
  computeBackdropView,
  computePolarView,
  computeTuningView,
  createPlaneFrame,
  projectSkyPoint,
  unprojectScreenPoint,
} from "../../../../components/skyfield-canvas/hooks/use-skyfield-view/skyfield-projection.utilities";
import { clampNumber } from "../../../use-skyfield-overrides/skyfield-geometry.utilities";
import {
  findSkyfieldStar,
  getSkyfieldDetails,
  publishSkyfieldCameraPose,
  publishSkyfieldDrawing,
} from "../../../use-skyfield-overrides/skyfield-store.utilities";
import { frameSkyfieldTarget } from "../../../use-skyfield-target/skyfield-framing.utilities";
import { REDUCED_MOTION_QUERY } from "../../../use-skyfield/skyfield.constants";
import {
  BODY_MOTION_DAMPING_RATE,
  BODY_SETTLE_PIXELS,
  CAMERA_DAMPING_RATE,
  MAXIMUM_ZOOM,
  MINIMUM_ZOOM,
  SETTLE_EPSILON,
} from "../../use-skyfield-camera.constants";

import {
  listDrawnBodies,
  readBodyTargets,
  readDrawable,
  resetMotionState,
  sampleAndApplyPlaybackFrame,
  toSkyfieldStyle,
  toTuningGround,
  updateTargetSidereal,
} from "./skyfield-camera.utilities";

import type {
  SkyfieldFrame,
  SkyPoint,
} from "../../../../components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
import type {
  SkyfieldFramingContext,
  SkyfieldTarget,
} from "../../../use-skyfield-target/use-skyfield-target.types";
import type { SkyfieldCameraPose } from "../../../use-skyfield/skyfield.types";
import type { SkyfieldCommitted } from "../../../use-skyfield/use-skyfield.types";
import type {
  SkyfieldCameraState,
  SkyfieldMotionState,
} from "../../use-skyfield-camera.types";

// 🌎 Public Functions

/** Creates the initial mutable camera and body motion state for `useSkyfieldCamera`. */
export function createInitialMotionState(
  target: Readonly<SkyfieldCameraState>,
): SkyfieldMotionState {
  return {
    almanac: undefined,
    bodyDetails: new Map(),
    camera: target,
    currentBodies: new Map(),
    currentSidereal: undefined,
    focus: undefined,
    focusZoom: undefined,
    followPose: undefined,
    frameId: 0,
    initialized: false,
    lockedRangeStartMs: undefined,
    released: false,
    sky: undefined,
    style: undefined,
    symbols: DEFAULT_CALENDAR_SYMBOLS,
    targetBodies: new Map(),
    targetCamera: target,
    targetSidereal: undefined,
    viewport: undefined,
  };
}

/** Draws each playback frame whole, before the almanac redraws its discs. */
export function createPlaybackListener(
  motion: SkyfieldMotionState,
): () => void {
  return () => {
    if (!sampleAndApplyPlaybackFrame(motion)) {
      return;
    }

    const followed = readFollowed(motion);

    if (followed !== undefined) {
      applyFramedPose(
        motion,
        frameSkyfieldTarget(followed.focus, followed.context),
      );
    }

    renderMotionFrame(motion);

    if (
      followed !== undefined &&
      !isCameraSettled(motion.camera, motion.targetCamera)
    ) {
      startMotionLoop(motion);
    }
  };
}

/** The target the camera is following: none once a pan has let go. */
export function followedTarget(
  motion: Readonly<SkyfieldMotionState>,
): SkyfieldTarget | undefined {
  return motion.released ? undefined : motion.focus;
}

/** Whether the user prefers reduced motion. */
export function prefersReducedMotion(): boolean {
  return globalThis.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** Publishes the current camera, sidereal turn and bodies for the canvas. */
export function renderMotionFrame(motion: Readonly<SkyfieldMotionState>): void {
  const ready = readDrawable(motion);

  // A sky left behind with the layout keeps its last drawing.
  if (ready === null) {
    return;
  }

  if (ready === undefined) {
    publishSkyfieldDrawing();

    return;
  }

  // Drawn here: helpers would pass the call depth limit.
  const { sky, style, viewport } = ready;
  const scene = { highlight: undefined, sky: sky.sky, symbols: motion.symbols };

  if (sky.input.fullDome === true) {
    const { altitudeDegrees, longitudeDegrees, zoom } = motion.camera;

    publishSkyfieldDrawing({
      background: style.gradient,
      drift: false,
      frame: computePolarView(motion.camera, viewport, {
        siderealDegrees: motion.currentSidereal ?? sky.sky.localSiderealDegrees,
      }),
      scene: {
        ...scene,
        almanac: motion.almanac,
        bodies: listDrawnBodies(motion),
      },
      style,
    });
    publishSkyfieldCameraPose({ altitudeDegrees, longitudeDegrees, zoom });

    return;
  }

  const backdrop = computeBackdropView(
    { ...style.backdrop, siderealDegrees: sky.sky.localSiderealDegrees },
    viewport,
  );
  const drawing = {
    background: style.gradient,
    drift: sky.input.still !== true,
    frame: backdrop,
    scene: { ...scene, almanac: undefined, bodies: [] },
    style,
    tuned: undefined,
  };

  publishSkyfieldDrawing(
    style.tuning
      ? {
          ...drawing,
          background: toTuningGround(style.gradient, viewport),
          frame: computeTuningView(backdrop),
          tuned: backdrop,
        }
      : drawing,
  );
}

/** Starts or continues the unified 60fps animation loop until camera, bodies, and sidereal angle settle. */
export function startMotionLoop(motion: SkyfieldMotionState): void {
  if (motion.frameId !== 0) {
    return;
  }

  let lastTimestamp = performance.now();

  const step = (now: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));

    lastTimestamp = now;

    const cameraAlpha = 1 - Math.exp(-CAMERA_DAMPING_RATE * dt);
    const bodyAlpha = 1 - Math.exp(-BODY_MOTION_DAMPING_RATE * dt);
    const skyDone = advanceSky(motion, bodyAlpha);
    const followed = readFollowed(motion);

    // No shared helper: another call would pass the call depth limit.
    if (followed !== undefined) {
      applyFramedPose(
        motion,
        frameSkyfieldTarget(followed.focus, followed.context),
      );
    }

    const nextCamera = interpolateCamera(
      motion.camera,
      motion.targetCamera,
      cameraAlpha,
    );
    const cameraDone = isCameraSettled(nextCamera, motion.targetCamera);

    motion.camera = cameraDone ? motion.targetCamera : nextCamera;
    renderMotionFrame(motion);
    motion.frameId = cameraDone && skyDone ? 0 : requestAnimationFrame(step);
  };

  motion.frameId = requestAnimationFrame(step);
}

/** Takes a newly arrived sky's targets, keeping its orientation during range playback; says whether to animate. */
export function syncIncomingSky(
  sky: SkyfieldCommitted | undefined,
  motion: SkyfieldMotionState,
  target: Readonly<SkyfieldCameraState>,
): boolean {
  motion.sky = sky;
  motion.style = sky && toSkyfieldStyle(sky.input);

  if (!target.active) {
    resetMotionState(motion);

    return false;
  }

  // The backdrop neither animates nor follows.
  if (sky?.input.fullDome !== true) {
    return false;
  }

  const playback = getSkyfieldPlayback();

  motion.bodyDetails = new Map(sky.bodies.map((body) => [body.slug, body]));
  motion.targetBodies = readBodyTargets(sky.bodies);
  updateTargetSidereal(sky.sky.localSiderealDegrees, motion, playback);

  const shouldAnimate = applyIncomingTargets(motion, target);

  // A followed target is framed by the loop, during playback too.
  return (
    (shouldAnimate && !playback.playing) || followedTarget(motion) !== undefined
  );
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

/** Advances the sky's rotation and bodies one damped step and reports whether both have settled. */
function advanceSky(motion: SkyfieldMotionState, alpha: number): boolean {
  const siderealDone = advanceSidereal(motion, alpha);
  const bodiesDone = advanceBodies(motion, alpha);

  return siderealDone && bodiesDone;
}

/** Makes the framed pose the camera's goal, moving with it during playback; unframed holds position. */
function applyFramedPose(
  motion: SkyfieldMotionState,
  framed: SkyfieldCameraPose | undefined,
): void {
  if (framed === undefined) {
    // The position holds, and the zoom stays the user's to change.
    motion.targetCamera = {
      ...motion.camera,
      zoom: motion.focusZoom ?? motion.camera.zoom,
    };
    motion.followPose = undefined;

    if (prefersReducedMotion()) {
      motion.camera = motion.targetCamera;
    }

    return;
  }

  const goal = {
    ...framed,
    active: true,
    zoom:
      motion.focusZoom ?? clampNumber(framed.zoom, MINIMUM_ZOOM, MAXIMUM_ZOOM),
  };

  if (prefersReducedMotion()) {
    motion.camera = goal;
  } else if (motion.followPose !== undefined && getSkyfieldPlayback().playing) {
    motion.camera = shiftCamera(motion.camera, motion.followPose, goal);
  }

  motion.followPose = goal;
  motion.targetCamera = goal;
}

/** Applies either an immediate snap or seeded transition for a fresh sky; returns whether to animate. */
function applyIncomingTargets(
  motion: SkyfieldMotionState,
  target: Readonly<SkyfieldCameraState>,
): boolean {
  const snap = !motion.initialized || prefersReducedMotion();

  if (snap) {
    // A followed view that has drawn keeps its pose; framing moves it.
    if (!motion.initialized || motion.focus === undefined) {
      motion.camera = target;
    }

    motion.currentSidereal = motion.targetSidereal;
    motion.currentBodies = new Map(motion.targetBodies);
    motion.initialized = true;
  } else {
    seedNewBodies(motion, motion.targetBodies);
  }

  return !snap;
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

/** The followed target, if any, and the drawn sky that frames it. */
function readFollowed(
  motion: Readonly<SkyfieldMotionState>,
): undefined | { context: SkyfieldFramingContext; focus: SkyfieldTarget } {
  const focus = followedTarget(motion);
  const { sky, viewport } = motion;

  if (
    focus === undefined ||
    viewport === undefined ||
    sky?.input.fullDome !== true
  ) {
    return undefined;
  }

  return {
    context: {
      bodies: motion.currentBodies,
      constellations: getSkyfieldDetails().constellations,
      findStar: findSkyfieldStar,
      plane: createPlaneFrame(viewport),
      siderealDegrees: motion.currentSidereal ?? sky.sky.localSiderealDegrees,
      viewport,
    },
    focus,
  };
}

/** Seeds newly plotted bodies at their target coordinates and prunes bodies removed by filters. */
function seedNewBodies(
  motion: SkyfieldMotionState,
  nextBodies: ReadonlyMap<string, SkyPoint>,
): void {
  motion.currentSidereal ??= motion.targetSidereal;

  for (const slug of motion.currentBodies.keys()) {
    if (!nextBodies.has(slug)) {
      motion.currentBodies.delete(slug);
    }
  }

  for (const [slug, point] of nextBodies) {
    if (!motion.currentBodies.has(slug)) {
      motion.currentBodies.set(slug, point);
    }
  }
}

/** Moves the camera by as much as the followed pose moved, keeping what is left to ease. */
function shiftCamera(
  camera: Readonly<SkyfieldCameraState>,
  from: Readonly<SkyfieldCameraState>,
  to: Readonly<SkyfieldCameraState>,
): SkyfieldCameraState {
  return {
    active: camera.active,
    altitudeDegrees:
      camera.altitudeDegrees + to.altitudeDegrees - from.altitudeDegrees,
    longitudeDegrees:
      camera.longitudeDegrees +
      shortestAngleDelta(from.longitudeDegrees, to.longitudeDegrees),
    zoom: (camera.zoom * to.zoom) / from.zoom,
  };
}

/** Shortest signed angle difference from `from` to `to`, in (-180, 180]. */
function shortestAngleDelta(from: number, to: number): number {
  return ((((to - from + 540) % 360) + 360) % 360) - 180;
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
