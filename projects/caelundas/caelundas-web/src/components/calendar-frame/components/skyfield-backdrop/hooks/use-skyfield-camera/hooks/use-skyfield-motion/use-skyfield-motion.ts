import { useRef as useReference } from "react";

import { createInitialMotionState } from "./skyfield-motion.utilities";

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

  // 🎁 Result
  return { motionReference };
}
