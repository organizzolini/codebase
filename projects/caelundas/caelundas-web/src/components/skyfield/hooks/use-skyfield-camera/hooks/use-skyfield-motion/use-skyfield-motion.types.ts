import type {
  SkyfieldCameraState,
  SkyfieldMotionState,
} from "../../use-skyfield-camera.types";
import type { UseSkyfieldMotionLoopResult } from "./hooks/use-skyfield-motion-loop/use-skyfield-motion-loop.types";
import type { RefObject as ReferenceObject } from "react";

// 🏷️ Types

/** Inputs for the skyfield motion state. */
export interface UseSkyfieldMotionProperties {
  /** Runs the one animation loop. */
  startMotionLoop: UseSkyfieldMotionLoopResult["startMotionLoop"];
  target: SkyfieldCameraState;
}

/** The sky's live animation state. */
export interface UseSkyfieldMotionResult {
  motionReference: Readonly<ReferenceObject<SkyfieldMotionState>>;
}
