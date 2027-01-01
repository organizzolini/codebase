import { useSkyfieldPlayback } from "../../../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { useSkyfieldStore } from "../../../use-skyfield-store/use-skyfield-store";
import { DEFAULT_OBSERVER } from "../../../use-skyfield/skyfield.constants";
import { useSkyfieldEasing } from "../use-skyfield-motion/hooks/use-skyfield-easing/use-skyfield-easing";
import { useSkyfieldMotionTargets } from "../use-skyfield-motion/hooks/use-skyfield-motion-targets/use-skyfield-motion-targets";

import type {
  SkyfieldCommitted,
  SkyfieldOptions,
} from "../../../use-skyfield/use-skyfield.types";
import type {
  SkyfieldCameraState,
  SkyfieldMotionState,
} from "../../use-skyfield-camera.types";
import type {
  GlideReads,
  IncomingReads,
  UseSkyfieldIncomingResult,
} from "./use-skyfield-incoming.types";

// 🧩 Hook

/**
 * Gives the way the motion takes on a newly arrived sky, or another map.
 */
export function useSkyfieldIncoming(): UseSkyfieldIncomingResult {
  // 🪝 Hooks
  const { getSkyfieldDrawing } = useSkyfieldStore();
  const {
    followedTarget,
    readBodyTargets,
    resetMotionState,
    shouldLockSidereal,
  } = useSkyfieldMotionTargets();
  const { prefersReducedMotion } = useSkyfieldEasing();
  const { getSkyfieldPlayback } = useSkyfieldPlayback();

  // 🏗 Setup

  // 💪 Handlers
  const receiveMap: UseSkyfieldIncomingResult["receiveMap"] = (
    motion,
    options,
    target,
  ) => {
    glideToMap({ getSkyfieldDrawing, prefersReducedMotion }, motion, {
      options,
      target,
    });
  };

  const receiveSky: UseSkyfieldIncomingResult["receiveSky"] = (
    motion,
    sky,
    target,
  ) => {
    glideFrom({ getSkyfieldDrawing, prefersReducedMotion }, motion, sky);

    const reads = {
      followedTarget,
      getSkyfieldPlayback,
      prefersReducedMotion,
      readBodyTargets,
      resetMotionState,
      shouldLockSidereal,
    };

    return takeSky(reads, sky, { motion, target });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { receiveMap, receiveSky };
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

/** Starts a glide from the view on screen when the sky changes layouts, or the backdrop opens on another point. */
function glideFrom(
  reads: Readonly<GlideReads>,
  motion: SkyfieldMotionState,
  sky: SkyfieldCommitted | undefined,
): void {
  if (!motion.sky || !sky || reads.prefersReducedMotion()) {
    motion.transition = undefined;

    return;
  }

  if (isNewView(motion.sky, sky)) {
    motion.transition = startGlide(reads);
  }
}

/** Starts a glide from the map on screen to another, the camera already where the link puts it there. */
function glideToMap(
  reads: Readonly<GlideReads>,
  motion: SkyfieldMotionState,
  {
    options,
    target,
  }: Readonly<{
    options: Readonly<SkyfieldOptions>;
    target: Readonly<SkyfieldCameraState>;
  }>,
): void {
  if (
    motion.options === undefined ||
    motion.options.projection === options.projection
  ) {
    return;
  }

  // Another layout's sky is still to arrive, and starts the glide itself.
  motion.transition =
    motion.sky?.interactive === options.interactive &&
    !reads.prefersReducedMotion()
      ? startGlide(reads)
      : undefined;
  // One map's altitude means nothing on another, so there is none to ease from.
  motion.camera = target;
}

/** Whether a sky is another layout's, or the backdrop's opened on another point. */
function isNewView(
  last: Readonly<SkyfieldCommitted>,
  next: Readonly<SkyfieldCommitted>,
): boolean {
  return (
    last.interactive !== next.interactive ||
    (!next.interactive &&
      last.sky.localSiderealDegrees !== next.sky.localSiderealDegrees)
  );
}

/** Opens the backdrop on its sky's angle, or holds where it has drifted while that is the same. */
function openBackdrop(
  { readBodyTargets, resetMotionState }: Readonly<IncomingReads>,
  motion: SkyfieldMotionState,
  sky: SkyfieldCommitted | undefined,
): void {
  const bodies = sky?.bodies ?? [];
  const opening = sky?.sky.localSiderealDegrees;
  const { currentSidereal, initialized, options, targetSidereal } = motion;
  // The motion is initialized only by the Skyfield layout, which was then left.
  const isHeld = !initialized && targetSidereal === opening;

  resetMotionState(motion);
  motion.currentBodies = readBodyTargets(bodies);
  motion.currentSidereal =
    isHeld || opening === undefined || options === undefined
      ? currentSidereal
      : opening + options.longitudeDegrees - DEFAULT_OBSERVER.longitudeDegrees;
  motion.targetSidereal = opening;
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

/** A glide from the view on screen, if there is one. */
function startGlide({
  getSkyfieldDrawing,
}: Readonly<GlideReads>): SkyfieldMotionState["transition"] {
  const from = getSkyfieldDrawing()?.frame;

  return from && { from, progress: 0, startedAt: undefined, turnDegrees: 0 };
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
  const { bodies } = sky ?? { bodies: [] };

  motion.sky = sky;
  motion.bodyDetails = new Map(bodies.map((body) => [body.slug, body]));

  if (!target.active) {
    openBackdrop(reads, motion, sky);

    return true;
  }

  // Held until the layout has a sky.
  if (sky?.interactive !== true) {
    return false;
  }

  const playback = reads.getSkyfieldPlayback();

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
