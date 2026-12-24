import { useEffect, useRef as useReference } from "react";

import { publishSkyfieldDrawing } from "../../../use-skyfield-overrides/skyfield-store.utilities";
import { REDUCED_MOTION_QUERY } from "../../../use-skyfield/skyfield.constants";

import {
  createInitialMotionState,
  startMotionLoop,
} from "./skyfield-motion.utilities";

import type { SkyfieldMotionState } from "../../use-skyfield-camera.types";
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
  }, []);

  // A drawing left behind would outlive its calendar.
  useEffect(() => {
    return () => {
      publishSkyfieldDrawing();
    };
  }, []);

  // 🎁 Result
  return { motionReference };
}
