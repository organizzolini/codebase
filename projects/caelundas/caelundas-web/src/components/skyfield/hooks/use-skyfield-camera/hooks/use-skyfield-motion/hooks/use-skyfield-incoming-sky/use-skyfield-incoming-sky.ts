import { useMemo } from "react";

import { useSkyfieldPlayback } from "../../../../../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { useSkyfieldStore } from "../../../../../use-skyfield-store/use-skyfield-store";
import { useSkyfieldEasing } from "../use-skyfield-easing/use-skyfield-easing";
import { useSkyfieldMotionTargets } from "../use-skyfield-motion-targets/use-skyfield-motion-targets";

import type { SkyPoint } from "../../../../../../components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
import type { SkyfieldCommitted } from "../../../../../use-skyfield/use-skyfield.types";
import type {
  SkyfieldCameraState,
  SkyfieldMotionState,
} from "../../../../use-skyfield-camera.types";
import type {
  IncomingTools,
  UseSkyfieldIncomingSkyResult,
} from "./use-skyfield-incoming-sky.types";

// 🧩 Hook

/**
 * Takes a newly arrived sky into the motion.
 */
export function useSkyfieldIncomingSky(): UseSkyfieldIncomingSkyResult {
  // 🪝 Hooks
  const {
    followedTarget,
    readBodyTargets,
    resetMotionState,
    shouldLockSidereal,
  } = useSkyfieldMotionTargets();
  const { prefersReducedMotion, shortestAngleDelta } = useSkyfieldEasing();
  const { getSkyfieldDrawing } = useSkyfieldStore();
  const { getSkyfieldPlayback } = useSkyfieldPlayback();

  // 🏗 Setup
  const tools = useMemo(
    () => ({
      followedTarget,
      getSkyfieldDrawing,
      getSkyfieldPlayback,
      prefersReducedMotion,
      readBodyTargets,
      resetMotionState,
      shortestAngleDelta,
      shouldLockSidereal,
    }),
    [
      followedTarget,
      getSkyfieldDrawing,
      getSkyfieldPlayback,
      prefersReducedMotion,
      readBodyTargets,
      resetMotionState,
      shortestAngleDelta,
      shouldLockSidereal,
    ],
  );

  // 💪 Handlers
  const actions = useMemo(() => createIncomingActions(tools), [tools]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...actions };
}

// 🔏 Private Functions

/** Applies either an immediate snap or seeded transition for a fresh sky; returns whether to animate. */
function applyIncomingTargets(
  motion: SkyfieldMotionState,
  target: Readonly<SkyfieldCameraState>,
  prefersReducedMotion: IncomingTools["prefersReducedMotion"],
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

/** The actions over one set of tools. */
function createIncomingActions(
  tools: Readonly<IncomingTools>,
): UseSkyfieldIncomingSkyResult {
  return {
    beginTransition: (motion, sky) => {
      glideFrom(tools, motion, sky);
    },
    syncIncomingSky: (sky, motion, target) =>
      takeSky(tools, sky, { motion, target }),
  };
}

/** Starts a glide from the view on screen when the sky changes layouts. */
function glideFrom(
  { getSkyfieldDrawing, prefersReducedMotion }: Readonly<IncomingTools>,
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

/** Takes a newly arrived sky's targets, keeping its orientation during range playback; says whether to animate. */
function takeSky(
  tools: Readonly<IncomingTools>,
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
    turnBackdrop(tools, motion, sky?.sky.localSiderealDegrees);

    return true;
  }

  // Held until the layout has a sky.
  if (sky?.interactive !== true) {
    return false;
  }

  const playback = tools.getSkyfieldPlayback();

  motion.bodyDetails = new Map(sky.bodies.map((body) => [body.slug, body]));
  motion.targetBodies = tools.readBodyTargets(sky.bodies);
  updateTargetSidereal(
    { motion, playback, shouldLockSidereal: tools.shouldLockSidereal },
    sky.sky.localSiderealDegrees,
  );

  const shouldAnimate = applyIncomingTargets(
    motion,
    target,
    tools.prefersReducedMotion,
  );

  // A followed target is framed by the loop, during playback too.
  return (
    (shouldAnimate && !playback.playing) ||
    tools.followedTarget(motion) !== undefined
  );
}

/** Turns the backdrop to a new angle from where it has drifted, or afresh when the Skyfield layout is left. */
function turnBackdrop(
  { resetMotionState, shortestAngleDelta }: Readonly<IncomingTools>,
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
    playback: Parameters<IncomingTools["shouldLockSidereal"]>[1];
    shouldLockSidereal: IncomingTools["shouldLockSidereal"];
  }>,
  siderealDegrees: number,
): void {
  if (shouldLockSidereal(motion, playback)) {
    return;
  }

  motion.lockedRangeStartMs = playback.rangeStartMs;
  motion.targetSidereal = siderealDegrees;
}
