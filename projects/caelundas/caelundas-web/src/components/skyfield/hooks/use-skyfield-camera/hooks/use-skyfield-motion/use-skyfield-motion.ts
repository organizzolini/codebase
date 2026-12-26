import { useEffect, useRef as useReference } from "react";

import { DEFAULT_CALENDAR_SYMBOLS } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.constants";
import { useSkyfieldStore } from "../../../use-skyfield-store/use-skyfield-store";
import { REDUCED_MOTION_QUERY } from "../../../use-skyfield/skyfield.constants";

import { useSkyfieldMotionLoop } from "./hooks/use-skyfield-motion-loop/use-skyfield-motion-loop";

import type {
  SkyfieldCameraState,
  SkyfieldMotionState,
} from "../../use-skyfield-camera.types";
import type {
  UseSkyfieldMotionProperties,
  UseSkyfieldMotionResult,
} from "./use-skyfield-motion.types";

// 🧩 Hook

/**
 * Holds the sky's mutable motion state, seeded from the first target pose.
 */
export function useSkyfieldMotion(
  properties: Readonly<UseSkyfieldMotionProperties>,
): UseSkyfieldMotionResult {
  const { target } = properties;

  // 🪝 Hooks
  const { startMotionLoop } = useSkyfieldMotionLoop();
  const { publishSkyfieldDrawing } = useSkyfieldStore();
  const motionReference = useReference<SkyfieldMotionState>(
    createInitialMotionState(target),
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // The loop stops under reduced motion, so ending that starts it again.
  useEffect(() => {
    const query = globalThis.matchMedia(REDUCED_MOTION_QUERY);
    const resume = (): void => {
      startMotionLoop(motionReference.current);
    };

    query.addEventListener("change", resume);

    return () => {
      query.removeEventListener("change", resume);
    };
  }, [startMotionLoop]);

  // A drawing left behind would outlive its calendar.
  useEffect(() => {
    return () => {
      publishSkyfieldDrawing();
    };
  }, [publishSkyfieldDrawing]);

  // 🎁 Result
  return { motionReference };
}

// 🔏 Private Functions

/** Creates the initial mutable camera and body motion state for `useSkyfieldCamera`. */
function createInitialMotionState(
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
    options: undefined,
    released: false,
    sky: undefined,
    symbols: DEFAULT_CALENDAR_SYMBOLS,
    targetBodies: new Map(),
    targetCamera: target,
    targetSidereal: undefined,
    transition: undefined,
    viewport: undefined,
  };
}
