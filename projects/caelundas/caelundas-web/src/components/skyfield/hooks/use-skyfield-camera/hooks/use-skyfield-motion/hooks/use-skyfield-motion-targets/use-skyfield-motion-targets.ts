import type { SkyPoint } from "../../../../../../components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
import type { SkyfieldTarget } from "../../../../../use-skyfield-target/use-skyfield-target.types";
import type { SkyfieldBodyDetail } from "../../../../../use-skyfield/skyfield.types";
import type { SkyfieldMotionState } from "../../../../use-skyfield-camera.types";
import type {
  SampleTools,
  UseSkyfieldMotionTargetsResult,
} from "./use-skyfield-motion-targets.types";

// 🧩 Hook

/**
 * Says what the motion follows and keeps of an incoming sky.
 */
export function useSkyfieldMotionTargets(): UseSkyfieldMotionTargetsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    followedTarget,
    readBodyTargets,
    resetMotionState,
    sampleAndApplyPlaybackFrame,
    shouldLockSidereal,
  };
}

// 🔏 Private Functions

/** The target the camera is following: none once a pan has let go. */
function followedTarget(
  motion: Readonly<SkyfieldMotionState>,
): SkyfieldTarget | undefined {
  return motion.released ? undefined : motion.focus;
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

/** Where each plotted body stands, by slug. */
function readBodyTargets(
  bodies: readonly SkyfieldBodyDetail[],
): Map<string, SkyPoint> {
  const map = new Map<string, SkyPoint>();

  for (const body of bodies) {
    map.set(body.slug, [body.rightAscensionHours, body.declinationDegrees]);
  }

  return map;
}

/** Clears active animation state when leaving the Skyfield layout. */
function resetMotionState(motion: SkyfieldMotionState): void {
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
function sampleAndApplyPlaybackFrame(
  {
    getSkyfieldPlaybackBracket,
    getSkyfieldPlaybackClockMs,
  }: Readonly<SampleTools>,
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

/** Whether the sky dome's sidereal orientation should stay locked across incoming skies. */
function shouldLockSidereal(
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
