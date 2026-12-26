import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";

import { useSkyfieldStore } from "../../../use-skyfield-store/use-skyfield-store";
import { parseSkyfieldTarget } from "../../../use-skyfield-target/skyfield-target.utilities";
import { EMPTY_SKYFIELD_ALMANAC } from "../../../use-skyfield/skyfield.constants";
import { useSkyfieldIncomingSky } from "../use-skyfield-motion/hooks/use-skyfield-incoming-sky/use-skyfield-incoming-sky";
import { useSkyfieldMotionLoop } from "../use-skyfield-motion/hooks/use-skyfield-motion-loop/use-skyfield-motion-loop";
import { useWindowSize } from "../use-window-size/use-window-size";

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
  const { motionReference, options, sky, symbols, target } = parameters;

  // 🪝 Hooks
  const { getSkyfieldAlmanac, subscribeSkyfieldAlmanac } = useSkyfieldStore();
  const { beginTransition, syncIncomingSky } = useSkyfieldIncomingSky();
  const { renderMotionFrame, startMotionLoop } = useSkyfieldMotionLoop();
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
    // The backdrop drifts by the settings and size it was just given.
    if (!options.interactive) {
      startMotionLoop(motion);
    }
  }, [almanac, options, size, symbols]);

  useSyncEffect(() => {
    const motion = motionReference.current;

    beginTransition(motion, sky);

    const animates = syncIncomingSky(sky, motion, target);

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
