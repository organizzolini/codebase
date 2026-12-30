import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";

import { useSkyfieldPlayback } from "../../../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { useSkyfieldStore } from "../../../use-skyfield-store/use-skyfield-store";
import { parseSkyfieldTarget } from "../../../use-skyfield-target/skyfield-target.utilities";
import { EMPTY_SKYFIELD_ALMANAC } from "../../../use-skyfield/skyfield.constants";
import { useSkyfieldEasing } from "../use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing";
import { useSkyfieldMotionTargets } from "../use-skyfield-motion/hooks/use-skyfield-motion-targets/use-skyfield-motion-targets";
import { useWindowSize } from "../use-window-size/use-window-size";

import type { UseSkyfieldStoreResult } from "../../../use-skyfield-store/use-skyfield-store.types";
import type { SkyfieldCommitted } from "../../../use-skyfield/use-skyfield.types";
import type {
  SkyfieldCameraState,
  SkyfieldLinkCamera,
  SkyfieldMotionState,
} from "../../use-skyfield-camera.types";
import type {
  IncomingReads,
  SkyfieldRedrawParameters,
  UseSkyfieldCameraRedrawResult,
} from "./use-skyfield-camera-redraw.types";

// 🧩 Hook

/**
 * Redraws what a new link, sky, almanac, setting or window size changes.
 */
export function useSkyfieldCameraRedraw(
  parameters: Readonly<SkyfieldRedrawParameters>,
): UseSkyfieldCameraRedrawResult {
  const {
    motionReference,
    options,
    renderMotionFrame,
    sky,
    startMotionLoop,
    symbols,
    target,
  } = parameters;

  // 🪝 Hooks
  const { getSkyfieldAlmanac, getSkyfieldDrawing, subscribeSkyfieldAlmanac } =
    useSkyfieldStore();
  const {
    followedTarget,
    readBodyTargets,
    resetMotionState,
    shouldLockSidereal,
  } = useSkyfieldMotionTargets();
  const { prefersReducedMotion, shortestAngleDelta } = useSkyfieldEasing();
  const { getSkyfieldPlayback } = useSkyfieldPlayback();
  const almanac = useSyncExternalStore(
    subscribeSkyfieldAlmanac,
    getSkyfieldAlmanac,
    getSkyfieldAlmanac,
  );
  const { size } = useWindowSize();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  const useSyncEffect =
    typeof document === "undefined" ? useEffect : useLayoutEffect;
  // Before the sky is read, so it follows what the link says now.
  useSyncEffect(() => {
    followLink(motionReference.current, target);
  }, [JSON.stringify(target)]);

  // Redraws what a new almanac, setting, symbol mode or window size changes.
  useSyncEffect(() => {
    const motion = motionReference.current;

    motion.almanac =
      options.interactive && almanac !== EMPTY_SKYFIELD_ALMANAC
        ? almanac
        : undefined;
    motion.options = options;
    motion.symbols = symbols;
    motion.viewport = size;
    renderMotionFrame(motion);
    // The backdrop drifts by what it was just given, and a focus is framed in it.
    if (!options.interactive || motion.focus !== undefined) {
      startMotionLoop(motion);
    }
  }, [almanac, options, size, symbols]);

  useSyncEffect(() => {
    const motion = motionReference.current;

    glideFrom({ getSkyfieldDrawing, prefersReducedMotion }, motion, sky);

    const reads = {
      followedTarget,
      getSkyfieldPlayback,
      prefersReducedMotion,
      readBodyTargets,
      resetMotionState,
      shortestAngleDelta,
      shouldLockSidereal,
    };
    const animates = takeSky(reads, sky, { motion, target });

    renderMotionFrame(motion);
    if (animates || motion.transition !== undefined) {
      startMotionLoop(motion);
    }
  }, [sky, target.active]);

  // 🎁 Result
  return {};
}

// 🔏 Private Functions

/** Applies either an immediate snap or seeded transition for a fresh sky; returns whether to animate. */
function applyIncomingTargets(
  motion: SkyfieldMotionState,
  target: Readonly<SkyfieldCameraState>,
  prefersReducedMotion: IncomingReads["prefersReducedMotion"],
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
  }

  return !snap;
}

/** Hands the motion what the link asks to follow, letting go of an earlier release. */
function followLink(
  motion: SkyfieldMotionState,
  link: Readonly<SkyfieldLinkCamera>,
): void {
  const focus = link.active ? parseSkyfieldTarget(link.focus) : undefined;

  // The same target keeps its last framing, so playback carries straight on.
  if (JSON.stringify(focus) !== JSON.stringify(motion.focus)) {
    motion.followPose = undefined;
  }

  motion.focus = focus;
  motion.focusZoom = link.focusZoom;
  motion.released = false;
}

/** Starts a glide from the view on screen when the sky changes layouts. */
function glideFrom(
  {
    getSkyfieldDrawing,
    prefersReducedMotion,
  }: Readonly<
    Pick<IncomingReads, "prefersReducedMotion"> &
      Pick<UseSkyfieldStoreResult, "getSkyfieldDrawing">
  >,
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

/** Starts newly plotted bodies at their targets, and drops the filtered out. */
function seedNewBodies(motion: SkyfieldMotionState): void {
  motion.currentSidereal ??= motion.targetSidereal;

  for (const slug of motion.currentBodies.keys()) {
    if (!motion.targetBodies.has(slug)) {
      motion.currentBodies.delete(slug);
    }
  }

  for (const [slug, point] of motion.targetBodies) {
    if (!motion.currentBodies.has(slug)) {
      motion.currentBodies.set(slug, point);
    }
  }
}

/** Takes a newly arrived sky's targets, keeping its orientation during range playback; says whether to animate. */
function takeSky(
  reads: Readonly<IncomingReads>,
  sky: SkyfieldCommitted | undefined,
  {
    motion,
    target,
  }: Readonly<{
    motion: SkyfieldMotionState;
    target: Readonly<SkyfieldCameraState>;
  }>,
): boolean {
  motion.sky = sky;

  if (!target.active) {
    turnBackdrop(reads, motion, sky?.sky.localSiderealDegrees);

    return true;
  }

  // Held until the layout has a sky.
  if (sky?.interactive !== true) {
    return false;
  }

  const playback = reads.getSkyfieldPlayback();

  motion.bodyDetails = new Map(sky.bodies.map((body) => [body.slug, body]));
  motion.targetBodies = reads.readBodyTargets(sky.bodies);
  updateTargetSidereal(
    { motion, playback, shouldLockSidereal: reads.shouldLockSidereal },
    sky.sky.localSiderealDegrees,
  );

  const shouldAnimate = applyIncomingTargets(
    motion,
    target,
    reads.prefersReducedMotion,
  );

  if (shouldAnimate) {
    seedNewBodies(motion);
  }

  // A followed target is framed by the loop, during playback too.
  return (
    (shouldAnimate && !playback.playing) ||
    reads.followedTarget(motion) !== undefined
  );
}

/** Turns the backdrop to a new angle from where it has drifted, or afresh when the Skyfield layout is left. */
function turnBackdrop(
  { resetMotionState, shortestAngleDelta }: Readonly<IncomingReads>,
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

/** Turns the sky toward a newly arrived sky's sidereal angle, unless playback holds the dome's orientation. */
function updateTargetSidereal(
  {
    motion,
    playback,
    shouldLockSidereal,
  }: Readonly<{
    motion: SkyfieldMotionState;
    playback: Parameters<IncomingReads["shouldLockSidereal"]>[1];
    shouldLockSidereal: IncomingReads["shouldLockSidereal"];
  }>,
  siderealDegrees: number,
): void {
  if (shouldLockSidereal(motion, playback)) {
    return;
  }

  motion.lockedRangeStartMs = playback.rangeStartMs;
  motion.targetSidereal = siderealDegrees;
}
