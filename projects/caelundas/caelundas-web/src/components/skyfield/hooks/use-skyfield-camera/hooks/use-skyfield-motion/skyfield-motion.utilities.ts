import { DEFAULT_CALENDAR_SYMBOLS } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.constants";
import { getSkyfieldPlayback } from "../../../../components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import {
  blendFrames,
  computeBackdropView,
  computePolarView,
  computeTuningView,
  createPlaneFrame,
} from "../../../../components/skyfield-canvas/hooks/use-skyfield-view/skyfield-projection.utilities";
import { clampNumber } from "../../../use-skyfield-overrides/skyfield-geometry.utilities";
import {
  findSkyfieldStar,
  getSkyfieldDetails,
  getSkyfieldDrawing,
  publishSkyfieldCameraPose,
  publishSkyfieldDrawing,
} from "../../../use-skyfield-overrides/skyfield-store.utilities";
import { frameSkyfieldTarget } from "../../../use-skyfield-target/skyfield-framing.utilities";
import { SKYFIELD_DETAILS_STORE } from "../../../use-skyfield/skyfield.constants";
import {
  DRIFT_STEP_PIXELS,
  MAXIMUM_ZOOM,
  MINIMUM_ZOOM,
} from "../../use-skyfield-camera.constants";

import {
  advanceTransition,
  driftSidereal,
  easeMotion,
  listDrawnBodies,
  prefersReducedMotion,
  readBodyTargets,
  readDrawable,
  resetMotionState,
  sampleAndApplyPlaybackFrame,
  shortestAngleDelta,
  updateTargetSidereal,
} from "./skyfield-camera.utilities";

import type { SkyPoint } from "../../../../components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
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

/** Starts a glide from the view on screen when the sky changes layouts. */
export function beginTransition(
  motion: SkyfieldMotionState,
  sky: SkyfieldCommitted | undefined,
): void {
  if (!motion.sky || !sky || prefersReducedMotion()) {
    motion.transition = undefined;

    return;
  }

  const from = getSkyfieldDrawing()?.frame;

  if (from && motion.sky.interactive !== sky.interactive) {
    motion.transition = {
      from,
      progress: 0,
      startedAt: undefined,
      turnDegrees: 0,
    };
  }
}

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
    options: undefined,
    released: false,
    sky: undefined,
    symbols: DEFAULT_CALENDAR_SYMBOLS,
    targetBodies: new Map(),
    targetCamera: target,
    targetSidereal: undefined,
    transition: undefined,
    viewport: undefined,
  };
}

/** Draws each playback frame whole, easing the camera in the same paint. */
export function createPlaybackListener(
  motion: SkyfieldMotionState,
): (elapsedSeconds?: number) => void {
  return (elapsedSeconds) => {
    if (!sampleAndApplyPlaybackFrame(motion)) {
      // Released from waiting, so drawn even with nothing to sample.
      if (elapsedSeconds === undefined) {
        renderMotionFrame(motion);
      }

      return;
    }

    const followed = readFollowed(motion);

    if (followed !== undefined) {
      applyFramedPose(
        motion,
        frameSkyfieldTarget(followed.focus, followed.context),
      );
    }

    // A keyframe arriving is no frame: it takes no time and waits its turn.
    const settled = easeMotion(motion, Math.min(0.05, elapsedSeconds ?? 0));

    renderMotionFrame(motion, elapsedSeconds !== undefined);

    if (!settled) {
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

/** Publishes the current camera, sidereal turn and bodies for the canvas. */
export function renderMotionFrame(
  motion: SkyfieldMotionState,
  fromPlayback = false,
): void {
  const ready = readDrawable(motion, fromPlayback);

  // Held: a sky left behind, or a playback frame is about to draw.
  if (ready === null) {
    return;
  }

  if (ready === undefined) {
    publishSkyfieldDrawing();

    return;
  }

  // Drawn here: helpers would pass the call depth limit.
  const { options, sky, viewport } = ready;
  const gradient = `linear-gradient(${options.backgroundTopColor}, ${options.backgroundBottomColor})`;
  const siderealDegrees =
    motion.currentSidereal ?? sky.sky.localSiderealDegrees;
  const view = options.interactive
    ? computePolarView(motion.camera, viewport, { siderealDegrees })
    : computeBackdropView({ ...options, siderealDegrees }, viewport);
  const { background, frame } = options.debug
    ? computeTuningView(view, gradient)
    : { background: gradient, frame: view };

  publishSkyfieldDrawing({
    background,
    frame: blendFrames(motion.transition, frame),
    options,
    scene: {
      almanac: motion.almanac,
      bodies: listDrawnBodies(motion),
      highlight: undefined,
      sky: sky.sky,
      symbols: motion.symbols,
    },
  });

  if (options.interactive) {
    const { altitudeDegrees, longitudeDegrees, zoom } = motion.camera;

    publishSkyfieldCameraPose({ altitudeDegrees, longitudeDegrees, zoom });
  }
}

/** Runs the one animation loop: easing until all settles in the Skyfield layout, drifting behind the others, and gliding between the two. */
export function startMotionLoop(motion: SkyfieldMotionState): void {
  if (motion.frameId !== 0) {
    return;
  }

  let lastTimestamp = performance.now();

  const step = (now: number): void => {
    const elapsed = (now - lastTimestamp) / 1000;

    advanceTransition(motion, now);

    const drift = motion.options?.interactive === false && motion.options;

    if (skipsFrame(motion, drift, elapsed)) {
      motion.frameId = requestAnimationFrame(step);

      return;
    }

    lastTimestamp = now;

    const followed = readFollowed(motion);

    // No shared helper: another call would pass the call depth limit.
    if (followed !== undefined) {
      applyFramedPose(
        motion,
        frameSkyfieldTarget(followed.focus, followed.context),
      );
    }

    const settled = drift
      ? driftSidereal(motion, elapsed)
      : easeMotion(motion, Math.min(0.05, Math.max(0.001, elapsed)));

    renderMotionFrame(motion);
    motion.frameId =
      settled && motion.transition === undefined
        ? 0
        : requestAnimationFrame(step);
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

  if (!target.active) {
    turnBackdrop(motion, sky?.sky.localSiderealDegrees);

    return true;
  }

  // Held until the layout has a sky.
  if (sky?.interactive !== true) {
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

/** The followed target, if any, and the drawn sky that frames it. */
function readFollowed(
  motion: Readonly<SkyfieldMotionState>,
): undefined | { context: SkyfieldFramingContext; focus: SkyfieldTarget } {
  const focus = followedTarget(motion);
  const { sky, viewport } = motion;

  if (
    focus === undefined ||
    viewport === undefined ||
    sky?.interactive !== true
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

/** Whether the drift since the last paint is too small to see, or a playback frame is to ease and draw. */
function skipsFrame(
  motion: SkyfieldMotionState,
  drift: false | Readonly<{ pixelsPerSecond: number }>,
  elapsed: number,
): boolean {
  return drift
    ? motion.transition === undefined &&
        elapsed * drift.pixelsPerSecond < DRIFT_STEP_PIXELS
    : SKYFIELD_DETAILS_STORE.playbackDrawing;
}

/** Turns the backdrop to a new angle from where it has drifted, or afresh when the Skyfield layout is left. */
function turnBackdrop(
  motion: SkyfieldMotionState,
  siderealDegrees: number | undefined,
): void {
  const { currentSidereal, initialized, targetSidereal } = motion;
  const drifted =
    initialized ||
    currentSidereal === undefined ||
    siderealDegrees === undefined ||
    targetSidereal === undefined
      ? siderealDegrees
      : currentSidereal + shortestAngleDelta(targetSidereal, siderealDegrees);

  resetMotionState(motion);
  motion.currentSidereal = drifted;
  motion.targetSidereal = siderealDegrees;
}
