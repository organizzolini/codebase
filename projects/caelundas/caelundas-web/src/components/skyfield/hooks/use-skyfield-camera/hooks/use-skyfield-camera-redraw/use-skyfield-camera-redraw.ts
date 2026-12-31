import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";

import { useSkyfieldStore } from "../../../use-skyfield-store/use-skyfield-store";
import { parseSkyfieldTarget } from "../../../use-skyfield-target/skyfield-target.utilities";
import { EMPTY_SKYFIELD_ALMANAC } from "../../../use-skyfield/skyfield.constants";
import { useWindowSize } from "../use-window-size/use-window-size";

import type { SkyfieldOptions } from "../../../use-skyfield/use-skyfield.types";
import type {
  SkyfieldLinkCamera,
  SkyfieldMotionState,
} from "../../use-skyfield-camera.types";
import type {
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
    receiveSky,
    renderMotionFrame,
    sky,
    startMotionLoop,
    symbols,
    target,
  } = parameters;

  // 🪝 Hooks
  const { getSkyfieldAlmanac, subscribeSkyfieldAlmanac } = useSkyfieldStore();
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

    // One map's numbers mean nothing on another, so a glide ends with its map.
    if (motion.options?.projection !== options.projection) {
      motion.transition = undefined;
    }

    motion.almanac = almanac === EMPTY_SKYFIELD_ALMANAC ? undefined : almanac;
    motion.currentSidereal = turnByLongitude(motion, options);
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

    const animates = receiveSky(motion, sky, target);

    renderMotionFrame(motion);
    if (animates || motion.transition !== undefined) {
      startMotionLoop(motion);
    }
  }, [sky, target.active]);

  // 🎁 Result
  return {};
}

// 🔏 Private Functions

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

/** The backdrop's angle once the link's longitude moves. */
function turnByLongitude(
  { currentSidereal, options: last }: Readonly<SkyfieldMotionState>,
  next: Readonly<SkyfieldOptions>,
): number | undefined {
  return currentSidereal === undefined ||
    last === undefined ||
    last.interactive ||
    next.interactive
    ? currentSidereal
    : currentSidereal + next.longitudeDegrees - last.longitudeDegrees;
}
