import { useMemo } from "react";

import { useSkyfieldPlayback } from "../../../../../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { useSkyfieldProjection } from "../../../../../../components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection";
import { useSkyfieldGeometry } from "../../../../../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { useSkyfieldStore } from "../../../../../use-skyfield-store/use-skyfield-store";
import { useSkyfieldFraming } from "../../../../../use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing";
import {
  MINIMUM_ZOOMS,
  SKYFIELD_ALTITUDES,
  SKYFIELD_PROJECTION_FAMILIES,
} from "../../../../../use-skyfield/projection-tables.constants";
import {
  DEFAULT_OPTIONS,
  SKYFIELD_DETAILS_STORE,
} from "../../../../../use-skyfield/skyfield.constants";
import {
  DRIFT_STEP_PIXELS,
  MAXIMUM_ZOOM,
} from "../../../../use-skyfield-camera.constants";
import { useSkyfieldEasing } from "../use-skyfield-easing/use-skyfield-easing";
import { useSkyfieldMotionTargets } from "../use-skyfield-motion-targets/use-skyfield-motion-targets";

import type { SkyfieldSceneBody } from "../../../../../../components/skyfield-canvas/skyfield-canvas.types";
import type {
  SkyfieldFramingContext,
  SkyfieldTarget,
} from "../../../../../use-skyfield-target/use-skyfield-target.types";
import type {
  SkyfieldCameraPose,
  SkyfieldProjectionName,
} from "../../../../../use-skyfield/skyfield.types";
import type {
  SkyfieldCommitted,
  SkyfieldOptions,
} from "../../../../../use-skyfield/use-skyfield.types";
import type {
  SkyfieldCameraState,
  SkyfieldMotionState,
} from "../../../../use-skyfield-camera.types";
import type {
  LoopSteps,
  UseSkyfieldMotionLoopResult,
} from "./use-skyfield-motion-loop.types";

// 🧩 Hook

/**
 * Draws the motion's frames: the loop's, playback's and one at a time.
 */
export function useSkyfieldMotionLoop(): UseSkyfieldMotionLoopResult {
  // 🪝 Hooks
  const {
    advanceTransition,
    driftSidereal,
    easeMotion,
    prefersReducedMotion,
    shortestAngleDelta,
  } = useSkyfieldEasing();
  const { followedTarget, sampleAndApplyPlaybackFrame } =
    useSkyfieldMotionTargets();
  const { frameSkyfieldTarget } = useSkyfieldFraming();
  const {
    blendFrames,
    computeBackdropView,
    computeCameraView,
    computeTuningView,
    createPlaneFrame,
  } = useSkyfieldProjection();
  const {
    getSkyfieldPlayback,
    getSkyfieldPlaybackBracket,
    getSkyfieldPlaybackClockMs,
  } = useSkyfieldPlayback();
  const { clampNumber } = useSkyfieldGeometry();
  const {
    findSkyfieldStar,
    getSkyfieldDetails,
    publishSkyfieldCameraPose,
    publishSkyfieldDrawing,
  } = useSkyfieldStore();
  const loop = useMemo(() => {
    const steps = {
      advanceTransition,
      blendFrames,
      clampNumber,
      computeBackdropView,
      computeCameraView,
      computeTuningView,
      createPlaneFrame,
      driftSidereal,
      easeMotion,
      findSkyfieldStar,
      followedTarget,
      frameSkyfieldTarget,
      getSkyfieldDetails,
      getSkyfieldPlayback,
      getSkyfieldPlaybackBracket,
      getSkyfieldPlaybackClockMs,
      prefersReducedMotion,
      publishSkyfieldCameraPose,
      publishSkyfieldDrawing,
      sampleAndApplyPlaybackFrame,
      shortestAngleDelta,
    };
    const renderMotionFrame = createFrameRenderer(steps);
    const startMotionLoop = createLoopStarter(steps, renderMotionFrame);
    const createPlaybackListener = createListenerFactory(steps, {
      renderMotionFrame,
      startMotionLoop,
    });

    return { createPlaybackListener, renderMotionFrame, startMotionLoop };
  }, [
    advanceTransition,
    blendFrames,
    clampNumber,
    computeBackdropView,
    computeCameraView,
    computeTuningView,
    createPlaneFrame,
    driftSidereal,
    easeMotion,
    findSkyfieldStar,
    followedTarget,
    frameSkyfieldTarget,
    getSkyfieldDetails,
    getSkyfieldPlayback,
    getSkyfieldPlaybackBracket,
    getSkyfieldPlaybackClockMs,
    prefersReducedMotion,
    publishSkyfieldCameraPose,
    publishSkyfieldDrawing,
    sampleAndApplyPlaybackFrame,
    shortestAngleDelta,
  ]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...loop };
}

// 🔏 Private Functions

/** Makes the framed pose the camera's goal, moving with it during playback; unframed holds position. */
function applyFramedPose(
  steps: Readonly<LoopSteps>,
  motion: SkyfieldMotionState,
  framed: SkyfieldCameraPose | undefined,
): void {
  const { projection } = motion.options ?? DEFAULT_OPTIONS;

  if (framed === undefined) {
    motion.targetCamera = holdCamera(steps, motion, projection);
    motion.followPose = undefined;

    if (steps.prefersReducedMotion()) {
      motion.camera = motion.targetCamera;
    }

    return;
  }

  const goal = {
    ...keepPoleSide(motion.camera, framed, projection),
    active: true,
    zoom:
      motion.focusZoom ??
      steps.clampNumber(framed.zoom, MINIMUM_ZOOMS[projection], MAXIMUM_ZOOM),
  };

  if (steps.prefersReducedMotion()) {
    motion.camera = goal;
  } else if (
    motion.followPose !== undefined &&
    steps.getSkyfieldPlayback().playing
  ) {
    motion.camera = shiftCamera(
      { camera: motion.camera, from: motion.followPose, to: goal },
      steps.shortestAngleDelta,
    );
  }

  motion.followPose = goal;
  motion.targetCamera = goal;
}

/** Publishes the current camera, sidereal turn and bodies for the canvas. */
function createFrameRenderer(
  steps: Readonly<LoopSteps>,
): UseSkyfieldMotionLoopResult["renderMotionFrame"] {
  return (motion, fromPlayback = false): void => {
    const ready = readDrawable(motion, fromPlayback);

    // Held: a sky left behind, or a playback frame is about to draw.
    if (ready === null) {
      return;
    }

    if (ready === undefined) {
      steps.publishSkyfieldDrawing();

      return;
    }

    // Drawn here: helpers would pass the call depth limit.
    const { options, sky, viewport } = ready;
    const gradient = `linear-gradient(${options.backgroundTopColor}, ${options.backgroundBottomColor})`;
    const siderealDegrees =
      motion.currentSidereal ?? sky.sky.localSiderealDegrees;
    const view = options.interactive
      ? steps.computeCameraView(motion.camera, viewport, {
          ...options,
          siderealDegrees,
        })
      : steps.computeBackdropView({ ...options, siderealDegrees }, viewport);
    const { background, frame } = options.debug
      ? steps.computeTuningView(view, gradient)
      : { background: gradient, frame: view };

    steps.publishSkyfieldDrawing({
      background,
      frame: steps.blendFrames(motion.transition, frame),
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

      steps.publishSkyfieldCameraPose({
        altitudeDegrees,
        longitudeDegrees,
        projection: options.projection,
        zoom,
      });
    }
  };
}

/** Draws each playback frame whole, easing the camera in the same paint. */
function createListenerFactory(
  steps: Readonly<LoopSteps>,
  {
    renderMotionFrame,
    startMotionLoop,
  }: Readonly<
    Pick<UseSkyfieldMotionLoopResult, "renderMotionFrame" | "startMotionLoop">
  >,
): UseSkyfieldMotionLoopResult["createPlaybackListener"] {
  return (motion) => (elapsedSeconds) => {
    if (!steps.sampleAndApplyPlaybackFrame(motion)) {
      // Released from waiting, so drawn even with nothing to sample.
      if (elapsedSeconds === undefined) {
        renderMotionFrame(motion);
      }

      return;
    }

    const followed = readFollowed(steps, motion);

    if (followed !== undefined) {
      applyFramedPose(
        steps,
        motion,
        steps.frameSkyfieldTarget(followed.focus, followed.context),
      );
    }

    // A keyframe arriving is no frame: it takes no time and waits its turn.
    const settled = steps.easeMotion(
      motion,
      Math.min(0.05, elapsedSeconds ?? 0),
    );

    renderMotionFrame(motion, elapsedSeconds !== undefined);

    if (!settled) {
      startMotionLoop(motion);
    }
  };
}

/** Runs the one animation loop: easing until all settles in the Skyfield layout, drifting behind the others, and gliding between the two. */
function createLoopStarter(
  steps: Readonly<LoopSteps>,
  renderMotionFrame: UseSkyfieldMotionLoopResult["renderMotionFrame"],
): UseSkyfieldMotionLoopResult["startMotionLoop"] {
  return (motion): void => {
    if (motion.frameId !== 0) {
      return;
    }

    let lastTimestamp = performance.now();

    const step = (now: number): void => {
      const elapsed = (now - lastTimestamp) / 1000;

      steps.advanceTransition(motion, now);

      const drift = motion.options?.interactive === false && motion.options;

      if (skipsFrame(motion, drift, elapsed)) {
        motion.frameId = requestAnimationFrame(step);

        return;
      }

      lastTimestamp = now;

      const followed = readFollowed(steps, motion);

      // No shared helper: another call would pass the call depth limit.
      if (followed !== undefined) {
        applyFramedPose(
          steps,
          motion,
          steps.frameSkyfieldTarget(followed.focus, followed.context),
        );
      }

      const settled = drift
        ? steps.driftSidereal(motion, elapsed)
        : steps.easeMotion(motion, Math.min(0.05, Math.max(0.001, elapsed)));

      renderMotionFrame(motion);
      motion.frameId =
        settled && motion.transition === undefined
          ? 0
          : requestAnimationFrame(step);
    };

    motion.frameId = requestAnimationFrame(step);
  };
}

/** The camera where it is, brought onto this map if another left it off, its zoom the user's to change. */
function holdCamera(
  { clampNumber }: Readonly<LoopSteps>,
  { camera, focusZoom }: Readonly<SkyfieldMotionState>,
  projection: SkyfieldProjectionName,
): SkyfieldCameraState {
  const { maximum, minimum } = SKYFIELD_ALTITUDES[projection];

  return {
    ...camera,
    altitudeDegrees: clampNumber(camera.altitudeDegrees, minimum, maximum),
    zoom: clampNumber(
      focusZoom ?? camera.zoom,
      MINIMUM_ZOOMS[projection],
      MAXIMUM_ZOOM,
    ),
  };
}

/** A framed pose from the side of the pole a polar view has gone over to, sparing it the turn back. */
function keepPoleSide(
  camera: Readonly<SkyfieldCameraState>,
  framed: SkyfieldCameraPose,
  projection: SkyfieldProjectionName,
): SkyfieldCameraPose {
  const { altitudeDegrees, longitudeDegrees } = framed;

  return camera.altitudeDegrees > 90 &&
    SKYFIELD_PROJECTION_FAMILIES[projection] === "polar"
    ? {
        ...framed,
        altitudeDegrees: 180 - altitudeDegrees,
        longitudeDegrees:
          longitudeDegrees + (longitudeDegrees > 0 ? -180 : 180),
      }
    : framed;
}

/** The plotted bodies where they now stand. */
function listDrawnBodies(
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

/** What the motion has to draw: null while the last drawing is to be held. */
function readDrawable(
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

  // Held until the sky is the layout's too and has started, then while
  // playback is about to draw.
  return sky.interactive !== options.interactive ||
    (motion.initialized
      ? !fromPlayback && SKYFIELD_DETAILS_STORE.playbackDrawing
      : sky.interactive)
    ? null
    : { options, sky, viewport };
}

/** The followed target, if any, and the drawn sky that frames it. */
function readFollowed(
  steps: Readonly<LoopSteps>,
  motion: Readonly<SkyfieldMotionState>,
): undefined | { context: SkyfieldFramingContext; focus: SkyfieldTarget } {
  const focus = steps.followedTarget(motion);
  const { options, sky, viewport } = motion;

  if (
    focus === undefined ||
    options === undefined ||
    viewport === undefined ||
    sky?.interactive !== true
  ) {
    return undefined;
  }

  return {
    context: {
      bodies: motion.currentBodies,
      constellations: steps.getSkyfieldDetails().constellations,
      findStar: steps.findSkyfieldStar,
      plane: steps.createPlaneFrame(viewport, options),
      siderealDegrees: motion.currentSidereal ?? sky.sky.localSiderealDegrees,
      viewport,
    },
    focus,
  };
}

/** Moves the camera by as much as the followed pose moved, keeping what is left to ease. */
function shiftCamera(
  {
    camera,
    from,
    to,
  }: Readonly<{
    camera: Readonly<SkyfieldCameraState>;
    from: Readonly<SkyfieldCameraState>;
    to: Readonly<SkyfieldCameraState>;
  }>,
  shortestAngleDelta: LoopSteps["shortestAngleDelta"],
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
