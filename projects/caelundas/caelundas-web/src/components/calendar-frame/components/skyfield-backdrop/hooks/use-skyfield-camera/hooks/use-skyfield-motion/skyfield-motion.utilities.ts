import { getSkyfieldPlayback } from "../../../../components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import { clampNumber } from "../../../use-skyfield-overrides/skyfield-geometry.utilities";
import {
  findSkyfieldStar,
  getSkyfieldDetails,
  publishSkyfieldCameraPose,
} from "../../../use-skyfield-overrides/skyfield-store.utilities";
import { frameSkyfieldTarget } from "../../../use-skyfield-target/skyfield-framing.utilities";
import {
  DEFAULT_OBSERVER,
  REDUCED_MOTION_QUERY,
} from "../../../use-skyfield/skyfield.constants";
import {
  BODY_MOTION_DAMPING_RATE,
  BODY_SETTLE_PIXELS,
  CAMERA_DAMPING_RATE,
  MAXIMUM_ZOOM,
  MINIMUM_ZOOM,
  RADIANS_PER_DEGREE,
  SETTLE_EPSILON,
} from "../../use-skyfield-camera.constants";

import {
  findSkyfieldGroups,
  parseCameraMetrics,
  readBodyTargets,
  resetMotionState,
  sampleAndApplyPlaybackFrame,
  shouldLockSidereal,
  updateAspectElements,
  updateUprightMarkers,
} from "./skyfield-camera.utilities";

import type {
  SkyfieldFramingContext,
  SkyfieldTarget,
} from "../../../use-skyfield-target/use-skyfield-target.types";
import type {
  SkyfieldBodyPoint,
  SkyfieldCameraPose,
} from "../../../use-skyfield/skyfield.types";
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
    appliedAspectTimeMs: undefined,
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
    targetBodies: new Map(),
    targetCamera: target,
    targetSidereal: undefined,
  };
}

/** Draws each playback frame whole, before the almanac redraws its discs. */
export function createPlaybackListener(
  contentReference: Readonly<{ current: HTMLDivElement | null }>,
  motion: SkyfieldMotionState,
): () => void {
  return () => {
    if (!sampleAndApplyPlaybackFrame(contentReference.current, motion)) {
      return;
    }

    const followed = readFollowed(contentReference.current, motion);

    if (followed !== undefined) {
      applyFramedPose(
        motion,
        frameSkyfieldTarget(followed.focus, followed.context),
      );
    }

    renderMotionFrame(contentReference.current, motion);

    if (
      followed !== undefined &&
      !isCameraSettled(motion.camera, motion.targetCamera)
    ) {
      startMotionLoop(contentReference, motion);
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

/** Writes current camera, sidereal rotation, body positions, and aspect lines onto the SVG. */
export function renderMotionFrame(
  container: HTMLDivElement | null,
  motion: Readonly<SkyfieldMotionState>,
): void {
  const groups = findSkyfieldGroups(container);
  const metrics =
    groups === undefined
      ? undefined
      : parseCameraMetrics(groups.svg, groups.cameraGroup, groups.spinGroup);

  if (groups === undefined || metrics === undefined) {
    return;
  }

  const { altitudeDegrees, longitudeDegrees, zoom } = motion.camera;
  const displayedSidereal = motion.currentSidereal ?? metrics.baseSidereal;
  const radiusCenter =
    metrics.referenceScale *
    Math.tan(((90 - altitudeDegrees) * RADIANS_PER_DEGREE) / 2);
  const spinDegrees = -(
    displayedSidereal +
    (longitudeDegrees - DEFAULT_OBSERVER.longitudeDegrees)
  );
  const transformSuffix = `rotate(${(-spinDegrees).toFixed(3)}) scale(${Math.min(2.4, Math.max(0.45, 1 / zoom)).toFixed(3)})`;

  groups.cameraGroup.setAttribute(
    "transform",
    `translate(${(metrics.width / 2).toFixed(2)} ${(metrics.height / 2 - zoom * radiusCenter).toFixed(2)}) scale(${zoom.toFixed(4)})`,
  );
  groups.spinGroup.dataset["skyfieldDisplayLst"] = displayedSidereal.toFixed(3);
  groups.spinGroup.setAttribute(
    "transform",
    `rotate(${spinDegrees.toFixed(3)})`,
  );
  updateAspectElements(groups.spinGroup, motion.currentBodies, transformSuffix);
  updateUprightMarkers(groups.spinGroup, motion.currentBodies, transformSuffix);
  publishSkyfieldCameraPose({ altitudeDegrees, longitudeDegrees, zoom });
}

/** Starts or continues the unified 60fps animation loop until camera, bodies, and sidereal angle settle. */
export function startMotionLoop(
  contentReference: Readonly<{ current: HTMLDivElement | null }>,
  motion: SkyfieldMotionState,
): void {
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
    const followed = readFollowed(contentReference.current, motion);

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
    renderMotionFrame(contentReference.current, motion);
    motion.frameId = cameraDone && skyDone ? 0 : requestAnimationFrame(step);
  };

  motion.frameId = requestAnimationFrame(step);
}

/** Synchronizes newly arrived SVG targets and locks sky orientation during range playback. */
export function syncIncomingSky(
  container: HTMLDivElement | null,
  motion: SkyfieldMotionState,
  target: Readonly<SkyfieldCameraState>,
): boolean {
  if (!target.active) {
    resetMotionState(motion);

    return false;
  }

  const spinGroup = container?.querySelector("[data-skyfield-spin]");

  if (!(spinGroup instanceof SVGElement)) {
    return false;
  }

  const playback = getSkyfieldPlayback();

  motion.appliedAspectTimeMs = undefined;
  motion.targetBodies = readBodyTargets(spinGroup);

  if (!shouldLockSidereal(motion, playback)) {
    const nextSidereal = Number(spinGroup.dataset["skyfieldLst"]);

    motion.lockedRangeStartMs = playback.rangeStartMs;
    motion.targetSidereal = Number.isFinite(nextSidereal)
      ? nextSidereal
      : undefined;
  }

  const shouldAnimate = applyIncomingTargets(motion, target);

  renderMotionFrame(container, motion);

  // A followed target is framed by the loop, during playback too.
  return (
    (shouldAnimate && !playback.playing) || followedTarget(motion) !== undefined
  );
}

// 🔏 Private Functions

/** Advances animated body coordinates one damped step and reports whether all have settled. */
function advanceBodies(motion: SkyfieldMotionState, alpha: number): boolean {
  let settled = true;

  for (const [slug, goal] of motion.targetBodies) {
    const current = motion.currentBodies.get(slug) ?? goal;
    const dx = goal.x - current.x;
    const dy = goal.y - current.y;

    if (Math.hypot(dx, dy) < BODY_SETTLE_PIXELS) {
      motion.currentBodies.set(slug, goal);
    } else {
      motion.currentBodies.set(slug, {
        x: current.x + dx * alpha,
        y: current.y + dy * alpha,
      });
      settled = false;
    }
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

/** Applies either an immediate snap or seeded transition when a fresh sky SVG mounts; returns whether to animate. */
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
  container: HTMLDivElement | null,
  motion: Readonly<SkyfieldMotionState>,
): undefined | { context: SkyfieldFramingContext; focus: SkyfieldTarget } {
  const focus = followedTarget(motion);
  const groups = findSkyfieldGroups(container);
  const metrics =
    groups &&
    parseCameraMetrics(groups.svg, groups.cameraGroup, groups.spinGroup);

  if (focus === undefined || metrics === undefined) {
    return undefined;
  }

  return {
    context: {
      bodies: motion.currentBodies,
      constellations: getSkyfieldDetails().constellations,
      findStar: findSkyfieldStar,
      referenceScale: metrics.referenceScale,
      siderealDegrees: motion.currentSidereal ?? metrics.baseSidereal,
      viewport: metrics,
    },
    focus,
  };
}

/** Seeds newly plotted bodies at their target coordinates and prunes bodies removed by filters. */
function seedNewBodies(
  motion: SkyfieldMotionState,
  nextBodies: ReadonlyMap<string, SkyfieldBodyPoint>,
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
