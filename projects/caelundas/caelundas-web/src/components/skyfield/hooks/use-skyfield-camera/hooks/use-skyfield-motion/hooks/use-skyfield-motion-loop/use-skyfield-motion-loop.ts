import { useMemo } from "react";

import { useSkyfieldPlayback } from "../../../../../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { useSkyfieldProjection } from "../../../../../../components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection";
import { useSkyfieldGeometry } from "../../../../../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { useSkyfieldStore } from "../../../../../use-skyfield-store/use-skyfield-store";
import { useSkyfieldFraming } from "../../../../../use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing";
import { SKYFIELD_DETAILS_STORE } from "../../../../../use-skyfield/skyfield.constants";
import {
  DRIFT_STEP_PIXELS,
  MAXIMUM_ZOOM,
  MINIMUM_ZOOM,
} from "../../../../use-skyfield-camera.constants";
import { useSkyfieldEasing } from "../use-skyfield-easing/use-skyfield-easing";
import { useSkyfieldMotionTargets } from "../use-skyfield-motion-targets/use-skyfield-motion-targets";

import type { SkyfieldSceneBody } from "../../../../../../components/skyfield-canvas/skyfield-canvas.types";
import type {
  SkyfieldFramingContext,
  SkyfieldTarget,
} from "../../../../../use-skyfield-target/use-skyfield-target.types";
import type { SkyfieldCameraPose } from "../../../../../use-skyfield/skyfield.types";
import type {
  SkyfieldCommitted,
  SkyfieldOptions,
} from "../../../../../use-skyfield/use-skyfield.types";
import type {
  SkyfieldCameraState,
  SkyfieldMotionState,
} from "../../../../use-skyfield-camera.types";
import type {
  LoopTools,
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
  const { frameSkyfieldTarget, framingTools } = useSkyfieldFraming();
  const {
    blendFrames,
    computeBackdropView,
    computePolarView,
    computeTuningView,
    createPlaneFrame,
    projectSkyPoint,
    unprojectScreenPoint,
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
    const tools = {
      advanceTransition,
      blendFrames,
      clampNumber,
      computeBackdropView,
      computePolarView,
      computeTuningView,
      createPlaneFrame,
      driftSidereal,
      easeMotion,
      findSkyfieldStar,
      followedTarget,
      frameSkyfieldTarget,
      framingTools,
      getSkyfieldDetails,
      getSkyfieldPlayback,
      getSkyfieldPlaybackBracket,
      getSkyfieldPlaybackClockMs,
      prefersReducedMotion,
      projectSkyPoint,
      publishSkyfieldCameraPose,
      publishSkyfieldDrawing,
      sampleAndApplyPlaybackFrame,
      shortestAngleDelta,
      unprojectScreenPoint,
    };
    const renderMotionFrame = createFrameRenderer(tools);
    const startMotionLoop = createLoopStarter(tools, renderMotionFrame);
    const createPlaybackListener = createListenerFactory(tools, {
      renderMotionFrame,
      startMotionLoop,
    });

    return { createPlaybackListener, renderMotionFrame, startMotionLoop };
  }, [
    advanceTransition,
    blendFrames,
    clampNumber,
    computeBackdropView,
    computePolarView,
    computeTuningView,
    createPlaneFrame,
    driftSidereal,
    easeMotion,
    findSkyfieldStar,
    followedTarget,
    frameSkyfieldTarget,
    framingTools,
    getSkyfieldDetails,
    getSkyfieldPlayback,
    getSkyfieldPlaybackBracket,
    getSkyfieldPlaybackClockMs,
    projectSkyPoint,
    prefersReducedMotion,
    publishSkyfieldCameraPose,
    publishSkyfieldDrawing,
    sampleAndApplyPlaybackFrame,
    shortestAngleDelta,
    unprojectScreenPoint,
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
  tools: Readonly<LoopTools>,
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

    if (tools.prefersReducedMotion()) {
      motion.camera = motion.targetCamera;
    }

    return;
  }

  const goal = {
    ...framed,
    active: true,
    zoom:
      motion.focusZoom ??
      tools.clampNumber(framed.zoom, MINIMUM_ZOOM, MAXIMUM_ZOOM),
  };

  if (tools.prefersReducedMotion()) {
    motion.camera = goal;
  } else if (
    motion.followPose !== undefined &&
    tools.getSkyfieldPlayback().playing
  ) {
    motion.camera = shiftCamera(
      { camera: motion.camera, from: motion.followPose, to: goal },
      tools.shortestAngleDelta,
    );
  }

  motion.followPose = goal;
  motion.targetCamera = goal;
}

/** Publishes the current camera, sidereal turn and bodies for the canvas. */
function createFrameRenderer(
  tools: Readonly<LoopTools>,
): UseSkyfieldMotionLoopResult["renderMotionFrame"] {
  return (motion, fromPlayback = false): void => {
    const ready = readDrawable(motion, fromPlayback);

    // Held: a sky left behind, or a playback frame is about to draw.
    if (ready === null) {
      return;
    }

    if (ready === undefined) {
      tools.publishSkyfieldDrawing();

      return;
    }

    // Drawn here: helpers would pass the call depth limit.
    const { options, sky, viewport } = ready;
    const gradient = `linear-gradient(${options.backgroundTopColor}, ${options.backgroundBottomColor})`;
    const siderealDegrees =
      motion.currentSidereal ?? sky.sky.localSiderealDegrees;
    const view = options.interactive
      ? tools.computePolarView(motion.camera, viewport, { siderealDegrees })
      : tools.computeBackdropView({ ...options, siderealDegrees }, viewport);
    const { background, frame } = options.debug
      ? tools.computeTuningView(view, gradient)
      : { background: gradient, frame: view };

    tools.publishSkyfieldDrawing({
      background,
      frame: tools.blendFrames(motion.transition, frame),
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

      tools.publishSkyfieldCameraPose({
        altitudeDegrees,
        longitudeDegrees,
        zoom,
      });
    }
  };
}

/** Draws each playback frame whole, easing the camera in the same paint. */
function createListenerFactory(
  tools: Readonly<LoopTools>,
  {
    renderMotionFrame,
    startMotionLoop,
  }: Readonly<
    Pick<UseSkyfieldMotionLoopResult, "renderMotionFrame" | "startMotionLoop">
  >,
): UseSkyfieldMotionLoopResult["createPlaybackListener"] {
  return (motion) => (elapsedSeconds) => {
    if (!tools.sampleAndApplyPlaybackFrame(tools, motion)) {
      // Released from waiting, so drawn even with nothing to sample.
      if (elapsedSeconds === undefined) {
        renderMotionFrame(motion);
      }

      return;
    }

    const followed = readFollowed(tools, motion);

    if (followed !== undefined) {
      applyFramedPose(
        tools,
        motion,
        tools.frameSkyfieldTarget(
          tools.framingTools,
          followed.focus,
          followed.context,
        ),
      );
    }

    // A keyframe arriving is no frame: it takes no time and waits its turn.
    const settled = tools.easeMotion(
      tools,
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
  tools: Readonly<LoopTools>,
  renderMotionFrame: UseSkyfieldMotionLoopResult["renderMotionFrame"],
): UseSkyfieldMotionLoopResult["startMotionLoop"] {
  return (motion): void => {
    if (motion.frameId !== 0) {
      return;
    }

    let lastTimestamp = performance.now();

    const step = (now: number): void => {
      const elapsed = (now - lastTimestamp) / 1000;

      tools.advanceTransition(motion, now);

      const drift = motion.options?.interactive === false && motion.options;

      if (skipsFrame(motion, drift, elapsed)) {
        motion.frameId = requestAnimationFrame(step);

        return;
      }

      lastTimestamp = now;

      const followed = readFollowed(tools, motion);

      // No shared helper: another call would pass the call depth limit.
      if (followed !== undefined) {
        applyFramedPose(
          tools,
          motion,
          tools.frameSkyfieldTarget(
            tools.framingTools,
            followed.focus,
            followed.context,
          ),
        );
      }

      const settled = drift
        ? tools.driftSidereal(tools.computeBackdropView, motion, elapsed)
        : tools.easeMotion(
            tools,
            motion,
            Math.min(0.05, Math.max(0.001, elapsed)),
          );

      renderMotionFrame(motion);
      motion.frameId =
        settled && motion.transition === undefined
          ? 0
          : requestAnimationFrame(step);
    };

    motion.frameId = requestAnimationFrame(step);
  };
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
  tools: Readonly<LoopTools>,
  motion: Readonly<SkyfieldMotionState>,
): undefined | { context: SkyfieldFramingContext; focus: SkyfieldTarget } {
  const focus = tools.followedTarget(motion);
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
      constellations: tools.getSkyfieldDetails().constellations,
      findStar: tools.findSkyfieldStar,
      plane: tools.createPlaneFrame(viewport),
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
  shortestAngleDelta: LoopTools["shortestAngleDelta"],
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
