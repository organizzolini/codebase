import { DEFAULT_CALENDAR_SYMBOLS } from "../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.constants";
import { getSkyfieldPlayback } from "../../../../components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import {
  computeBackdropView,
  computePolarView,
  computeTuningView,
  createPlaneFrame,
} from "../../../../components/skyfield-canvas/hooks/use-skyfield-view/skyfield-projection.utilities";
import { clampNumber } from "../../../use-skyfield-overrides/skyfield-geometry.utilities";
import {
  findSkyfieldStar,
  getSkyfieldDetails,
  publishSkyfieldCameraPose,
  publishSkyfieldDrawing,
} from "../../../use-skyfield-overrides/skyfield-store.utilities";
import { frameSkyfieldTarget } from "../../../use-skyfield-target/skyfield-framing.utilities";
import {
  REDUCED_MOTION_QUERY,
  SKYFIELD_DETAILS_STORE,
} from "../../../use-skyfield/skyfield.constants";
import {
  MAXIMUM_ZOOM,
  MINIMUM_ZOOM,
} from "../../use-skyfield-camera.constants";

import {
  easeMotion,
  listDrawnBodies,
  readBodyTargets,
  readDrawable,
  resetMotionState,
  sampleAndApplyPlaybackFrame,
  shortestAngleDelta,
  toSkyfieldStyle,
  toTuningGround,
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

/** Whether the user prefers reduced motion. */
export function prefersReducedMotion(): boolean {
  return globalThis.matchMedia(REDUCED_MOTION_QUERY).matches;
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

    // A playback frame eases and draws, so this one only waits.
    if (SKYFIELD_DETAILS_STORE.playbackDrawing) {
      motion.frameId = requestAnimationFrame(step);

      return;
    }

    const followed = readFollowed(motion);

    // No shared helper: another call would pass the call depth limit.
    if (followed !== undefined) {
      applyFramedPose(
        motion,
        frameSkyfieldTarget(followed.focus, followed.context),
      );
    }

    const settled = easeMotion(motion, dt);

    renderMotionFrame(motion);
    motion.frameId = settled ? 0 : requestAnimationFrame(step);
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
